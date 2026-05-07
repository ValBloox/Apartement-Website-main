"""
PIK2 Residence — Backend regression tests.

Covers:
- Public endpoints: GET /api/units, GET /api/units/{slug}, GET /api/config
- Auth: POST /api/auth/login, /api/auth/logout, GET /api/auth/me
- Admin: PATCH /api/admin/units/{slug}/toggle
- Auth fallback via Authorization: Bearer header
- Persistence verification of toggle through GET round-trip
- Cleanup: restores units to original seeded is_booked state
"""

import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://pik2-exclusive-units.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@pik2residence.com"
ADMIN_PASSWORD = "admin123"

# Original seed state (per server.py SEED_UNITS)
SEEDED_BOOKED = {"manhattan-suite-8b", "atlantis-1br-9c"}
ALL_SLUGS = {
    "manhattan-suite-8a", "manhattan-suite-8b", "manhattan-suite-8c",
    "atlantis-studio-5a", "atlantis-1br-7b", "atlantis-1br-9c",
    "manhattan-3br-15a", "manhattan-3br-18b", "atlantis-2br-11d",
    "manhattan-penthouse-22a",
}


# ---------------- Fixtures ----------------
@pytest.fixture(scope="module")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_session():
    """Authenticated session with httpOnly cookie."""
    s = requests.Session()
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        pytest.skip(f"Admin login failed: {r.status_code} {r.text}")
    return s


# ---------------- Public Endpoints ----------------
class TestPublic:
    def test_root(self, http):
        r = http.get(f"{API}/")
        assert r.status_code == 200
        assert "PIK2" in r.json().get("message", "")

    def test_config_returns_whatsapp(self, http):
        r = http.get(f"{API}/config")
        assert r.status_code == 200
        data = r.json()
        assert data.get("whatsapp") == "6282117371668"

    def test_units_list_returns_10(self, http):
        r = http.get(f"{API}/units")
        assert r.status_code == 200
        units = r.json()
        assert isinstance(units, list)
        assert len(units) == 10, f"Expected 10 units, got {len(units)}"
        slugs = {u["slug"] for u in units}
        assert slugs == ALL_SLUGS, f"Slug mismatch: {slugs ^ ALL_SLUGS}"
        # Validate required fields exist
        for u in units:
            for key in ("id", "slug", "name", "tower", "type", "bedrooms",
                        "bathrooms", "sqm", "floor", "price", "price_label",
                        "image", "gallery", "amenities", "features", "is_booked"):
                assert key in u, f"missing {key} in {u['slug']}"
            assert "_id" not in u, "Mongo _id leaked into response"

    def test_seeded_booked_units(self, http):
        """2 units must be is_booked=true: manhattan-suite-8b, atlantis-1br-9c."""
        r = http.get(f"{API}/units")
        assert r.status_code == 200
        booked = {u["slug"] for u in r.json() if u["is_booked"]}
        assert booked == SEEDED_BOOKED, f"Expected booked {SEEDED_BOOKED}, got {booked}"

    def test_unit_detail_valid_slug(self, http):
        r = http.get(f"{API}/units/manhattan-suite-8a")
        assert r.status_code == 200
        u = r.json()
        assert u["slug"] == "manhattan-suite-8a"
        assert u["name"] == "The Manhattan Suite — Unit 8A"
        assert u["bedrooms"] == 2
        assert u["price"] == 8500000

    def test_unit_detail_invalid_slug_404(self, http):
        r = http.get(f"{API}/units/this-slug-does-not-exist")
        assert r.status_code == 404


# ---------------- Auth ----------------
class TestAuth:
    def test_login_success_sets_cookie(self, http):
        s = requests.Session()
        r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert r.status_code == 200
        body = r.json()
        assert body["email"] == ADMIN_EMAIL
        assert body["role"] == "admin"
        assert "id" in body and "name" in body
        # cookie set
        assert "access_token" in s.cookies, f"access_token cookie not set; cookies={dict(s.cookies)}"
        # Validate Set-Cookie attributes
        set_cookie = r.headers.get("set-cookie", "")
        assert "HttpOnly" in set_cookie, f"cookie not HttpOnly: {set_cookie}"
        assert "Secure" in set_cookie, f"cookie not Secure: {set_cookie}"

    def test_login_wrong_password(self, http):
        r = http.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": "wrong-password"})
        assert r.status_code == 401

    def test_login_unknown_user(self, http):
        r = http.post(f"{API}/auth/login", json={"email": "nobody@example.com", "password": "x"})
        assert r.status_code == 401

    def test_me_without_cookie_401(self):
        s = requests.Session()
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_cookie(self, admin_session):
        r = admin_session.get(f"{API}/auth/me")
        assert r.status_code == 200
        u = r.json()
        assert u["email"] == ADMIN_EMAIL
        assert u["role"] == "admin"

    def test_me_with_bearer_header(self, http):
        """Login then re-use token via Authorization header (no cookie)."""
        s = requests.Session()
        login = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert login.status_code == 200
        token = s.cookies.get("access_token")
        assert token, "no token from cookie"
        # Use clean session without cookie, only Bearer header
        clean = requests.Session()
        r = clean.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {token}"})
        assert r.status_code == 200, f"Bearer fallback failed: {r.status_code} {r.text}"
        assert r.json()["email"] == ADMIN_EMAIL

    def test_logout_clears_cookie(self):
        s = requests.Session()
        login = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
        assert login.status_code == 200
        # /me works
        assert s.get(f"{API}/auth/me").status_code == 200
        # logout
        out = s.post(f"{API}/auth/logout")
        assert out.status_code == 200
        # Cookie cleared in jar (delete_cookie sets empty/expired)
        # Subsequent /me must be 401
        r = s.get(f"{API}/auth/me")
        assert r.status_code == 401, f"Expected 401 after logout, got {r.status_code}"


# ---------------- Admin: toggle ----------------
class TestToggle:
    SLUG = "manhattan-suite-8a"  # initially is_booked=False

    def test_toggle_requires_auth(self, http):
        r = http.patch(f"{API}/admin/units/{self.SLUG}/toggle", json={"is_booked": True})
        assert r.status_code == 401

    def test_toggle_with_admin_persists(self, admin_session, http):
        # Read current value
        original = http.get(f"{API}/units/{self.SLUG}").json()["is_booked"]
        target = not original
        # Toggle
        r = admin_session.patch(
            f"{API}/admin/units/{self.SLUG}/toggle",
            json={"is_booked": target},
        )
        assert r.status_code == 200, f"toggle failed: {r.status_code} {r.text}"
        body = r.json()
        assert body["slug"] == self.SLUG
        assert body["is_booked"] == target
        assert "_id" not in body

        # Verify persistence via public GET (single unit)
        r2 = http.get(f"{API}/units/{self.SLUG}")
        assert r2.status_code == 200
        assert r2.json()["is_booked"] == target

        # Verify persistence via list endpoint
        r3 = http.get(f"{API}/units")
        unit_in_list = next(u for u in r3.json() if u["slug"] == self.SLUG)
        assert unit_in_list["is_booked"] == target

        # Restore original
        restore = admin_session.patch(
            f"{API}/admin/units/{self.SLUG}/toggle",
            json={"is_booked": original},
        )
        assert restore.status_code == 200
        assert restore.json()["is_booked"] == original

    def test_toggle_invalid_slug_404(self, admin_session):
        r = admin_session.patch(
            f"{API}/admin/units/no-such-slug/toggle",
            json={"is_booked": True},
        )
        assert r.status_code == 404


# ---------------- Cleanup: ensure seed state ----------------
def test_zz_final_state_matches_seed(http, admin_session):
    """Final guard: ensure exactly the 2 originally-booked units are booked."""
    r = http.get(f"{API}/units")
    assert r.status_code == 200
    booked = {u["slug"] for u in r.json() if u["is_booked"]}
    if booked != SEEDED_BOOKED:
        # restore using admin
        for u in r.json():
            desired = u["slug"] in SEEDED_BOOKED
            if u["is_booked"] != desired:
                admin_session.patch(
                    f"{API}/admin/units/{u['slug']}/toggle",
                    json={"is_booked": desired},
                )
        r2 = http.get(f"{API}/units")
        booked = {u["slug"] for u in r2.json() if u["is_booked"]}
    assert booked == SEEDED_BOOKED
