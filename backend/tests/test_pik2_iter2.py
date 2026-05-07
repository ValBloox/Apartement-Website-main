"""
PIK2 Residence — Iteration 2 backend tests.

Covers new features:
- Lead capture: POST /api/leads (validation + email fire-and-forget)
- Admin Leads CRUD: GET/PATCH/DELETE /api/admin/leads
- Admin Units CRUD: POST/PUT/DELETE /api/admin/units
- Discount fields on /api/units (default 5/10, penthouse 7/12)
- Auth gating on admin endpoints
- Cleanup: removes any units/leads created during the run
"""

import os
import time
import pytest
import requests

BASE_URL = os.environ.get(
    "REACT_APP_BACKEND_URL",
    "https://pik2-exclusive-units.preview.emergentagent.com",
).rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_EMAIL = "admin@pik2residence.com"
ADMIN_PASSWORD = "admin123"

# Track resources we create so we can clean up at end
_created_unit_slugs: list[str] = []
_created_lead_ids: list[str] = []


# ---------------- Fixtures ----------------
@pytest.fixture(scope="module")
def http():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="module")
def admin_session():
    s = requests.Session()
    r = s.post(f"{API}/auth/login", json={"email": ADMIN_EMAIL, "password": ADMIN_PASSWORD})
    if r.status_code != 200:
        pytest.skip(f"Admin login failed: {r.status_code} {r.text}")
    return s


@pytest.fixture(scope="module", autouse=True)
def cleanup_after_module(admin_session):
    yield
    # Clean any test-created leads
    for lid in list(_created_lead_ids):
        try:
            admin_session.delete(f"{API}/admin/leads/{lid}")
        except Exception:
            pass
    # Clean any test-created units (by slug)
    for slug in list(_created_unit_slugs):
        try:
            admin_session.delete(f"{API}/admin/units/{slug}")
        except Exception:
            pass


# ---------------- Public: Leads ----------------
class TestLeadCreate:
    def test_create_lead_success(self, http):
        payload = {
            "name": "TEST_Tester One",
            "phone": "081234567890",
            "email": "tester@example.com",
            "unit_slug": "manhattan-suite-8a",
            "unit_name": "The Manhattan Suite — Unit 8A",
            "message": "TEST_lead — please ignore",
        }
        r = http.post(f"{API}/leads", json=payload)
        assert r.status_code == 200, f"{r.status_code} {r.text}"
        body = r.json()
        assert "id" in body and isinstance(body["id"], str)
        assert body["name"] == payload["name"]
        assert body["phone"] == payload["phone"]
        assert body["status"] == "new"
        assert "created_at" in body and body["created_at"]
        assert "_id" not in body
        _created_lead_ids.append(body["id"])

    def test_create_lead_minimal_fields(self, http):
        # email/unit_slug/unit_name optional; message optional
        r = http.post(f"{API}/leads", json={"name": "TEST_Min", "phone": "081200000000"})
        assert r.status_code == 200
        b = r.json()
        assert b["name"] == "TEST_Min"
        assert b["status"] == "new"
        _created_lead_ids.append(b["id"])

    def test_create_lead_validation_short_name(self, http):
        r = http.post(f"{API}/leads", json={"name": "A", "phone": "081234567890"})
        assert r.status_code == 422

    def test_create_lead_validation_short_phone(self, http):
        r = http.post(f"{API}/leads", json={"name": "TEST_Valid Name", "phone": "123"})
        assert r.status_code == 422

    def test_create_lead_validation_missing_required(self, http):
        r = http.post(f"{API}/leads", json={"name": "TEST_No Phone"})
        assert r.status_code == 422

    def test_create_lead_invalid_email(self, http):
        r = http.post(f"{API}/leads", json={
            "name": "TEST_BadEmail", "phone": "081234567890", "email": "not-an-email"
        })
        assert r.status_code == 422

    def test_create_lead_email_log_present(self, http):
        """Create a lead and check backend log for 'Lead email sent' line.
        Uses supervisor log file. If file not readable in this env, skip."""
        log_path = "/var/log/supervisor/backend.out.log"
        # Snapshot size before
        try:
            before = os.path.getsize(log_path)
        except Exception:
            pytest.skip(f"Cannot stat backend log: {log_path}")
        r = http.post(f"{API}/leads", json={
            "name": "TEST_EmailCheck", "phone": "081299999999",
            "message": "TEST_email log check"
        })
        assert r.status_code == 200
        _created_lead_ids.append(r.json()["id"])
        # Allow async send_lead_notification to complete
        time.sleep(4)
        try:
            with open(log_path, "rb") as f:
                f.seek(before)
                tail = f.read().decode("utf-8", errors="ignore")
        except Exception as e:
            pytest.skip(f"Cannot read backend log: {e}")
        assert "Lead email sent" in tail or "Email send failed" in tail, (
            f"Neither success nor failure log line found after creating lead. Tail:\n{tail[-1500:]}"
        )
        # We require success line per request
        assert "Lead email sent" in tail, f"Expected 'Lead email sent' in log. Tail:\n{tail[-1500:]}"


# ---------------- Admin: Leads ----------------
class TestAdminLeads:
    def test_list_leads_requires_auth(self, http):
        r = http.get(f"{API}/admin/leads")
        assert r.status_code == 401

    def test_list_leads_sorted_desc(self, admin_session, http):
        # ensure at least one lead exists from previous tests
        r = admin_session.get(f"{API}/admin/leads")
        assert r.status_code == 200
        leads = r.json()
        assert isinstance(leads, list)
        # Validate sort: created_at desc
        timestamps = [l["created_at"] for l in leads]
        assert timestamps == sorted(timestamps, reverse=True), "Leads not sorted newest first"
        for l in leads:
            assert "_id" not in l
            for key in ("id", "name", "phone", "status", "created_at"):
                assert key in l

    def test_patch_lead_status_contacted(self, admin_session, http):
        # create a lead
        r = http.post(f"{API}/leads", json={"name": "TEST_Patch", "phone": "081211112222"})
        assert r.status_code == 200
        lid = r.json()["id"]
        _created_lead_ids.append(lid)
        # patch -> contacted
        r2 = admin_session.patch(f"{API}/admin/leads/{lid}", json={"status": "contacted"})
        assert r2.status_code == 200, r2.text
        assert r2.json()["status"] == "contacted"
        assert r2.json()["id"] == lid
        # verify via list (find this lead)
        listing = admin_session.get(f"{API}/admin/leads").json()
        match = next((l for l in listing if l["id"] == lid), None)
        assert match and match["status"] == "contacted"

    def test_patch_lead_invalid_status(self, admin_session, http):
        r = http.post(f"{API}/leads", json={"name": "TEST_BadStatus", "phone": "081233334444"})
        lid = r.json()["id"]
        _created_lead_ids.append(lid)
        r2 = admin_session.patch(f"{API}/admin/leads/{lid}", json={"status": "garbage"})
        assert r2.status_code == 400

    def test_patch_lead_unknown_id_404(self, admin_session):
        r = admin_session.patch(
            f"{API}/admin/leads/00000000-0000-0000-0000-000000000000",
            json={"status": "closed"},
        )
        assert r.status_code == 404

    def test_delete_lead_unknown_id_404(self, admin_session):
        r = admin_session.delete(f"{API}/admin/leads/00000000-0000-0000-0000-000000000000")
        assert r.status_code == 404

    def test_delete_lead_success_and_gone(self, admin_session, http):
        r = http.post(f"{API}/leads", json={"name": "TEST_DeleteMe", "phone": "081255556666"})
        lid = r.json()["id"]
        # Don't add to cleanup list since we delete now
        d = admin_session.delete(f"{API}/admin/leads/{lid}")
        assert d.status_code == 200
        # confirm gone in list
        listing = admin_session.get(f"{API}/admin/leads").json()
        assert all(l["id"] != lid for l in listing)


# ---------------- Discount fields on units ----------------
class TestUnitsDiscount:
    def test_units_have_discount_fields(self, http):
        r = http.get(f"{API}/units")
        assert r.status_code == 200
        for u in r.json():
            assert "discount_6m" in u, f"missing discount_6m on {u['slug']}"
            assert "discount_12m" in u, f"missing discount_12m on {u['slug']}"
            if u["slug"] == "manhattan-penthouse-22a":
                assert u["discount_6m"] == 7
                assert u["discount_12m"] == 12
            else:
                assert u["discount_6m"] == 5, f"{u['slug']} 6m={u['discount_6m']}"
                assert u["discount_12m"] == 10, f"{u['slug']} 12m={u['discount_12m']}"


# ---------------- Admin: Units CRUD ----------------
class TestAdminUnitsCRUD:
    def test_create_unit_requires_auth(self, http):
        r = http.post(f"{API}/admin/units", json={
            "name": "TEST_NoAuth Unit", "type": "1BR",
            "sqm": 40, "floor": 3, "price": 5000000,
            "price_label": "Rp 5.000.000",
            "image": "https://example.com/x.jpg",
        })
        assert r.status_code == 401

    def test_create_update_delete_unit_flow(self, admin_session, http):
        # CREATE
        payload = {
            "name": "TEST_Sky Loft Demo",
            "tower": "Tower Test",
            "type": "1BR",
            "bedrooms": 1, "bathrooms": 1,
            "sqm": 42, "floor": 6,
            "price": 6000000,
            "price_label": "Rp 6.000.000",
            "short_desc": "Test created",
            "description": "TEST_unit for iter2 testing",
            "image": "https://example.com/cover.jpg",
            "gallery": ["https://example.com/g1.jpg"],
            "amenities": ["Smart Lock"],
            "features": ["Test"],
        }
        r = admin_session.post(f"{API}/admin/units", json=payload)
        assert r.status_code == 200, r.text
        body = r.json()
        assert "_id" not in body
        assert body["name"] == payload["name"]
        assert body["sqm"] == 42
        assert body["price"] == 6000000
        assert body["slug"], "slug autogen"
        # default discounts
        assert body["discount_6m"] == 5
        assert body["discount_12m"] == 10
        # order should be > existing max (>=11)
        assert body["order"] >= 11
        slug = body["slug"]
        _created_unit_slugs.append(slug)

        # Verify via public GET
        r2 = http.get(f"{API}/units/{slug}")
        assert r2.status_code == 200
        assert r2.json()["name"] == payload["name"]

        # Verify list count grew
        all_units = http.get(f"{API}/units").json()
        assert any(u["slug"] == slug for u in all_units)

        # UPDATE
        update_payload = {**payload, "price": 6500000, "price_label": "Rp 6.500.000",
                          "sqm": 44, "discount_6m": 6, "discount_12m": 11}
        r3 = admin_session.put(f"{API}/admin/units/{slug}", json=update_payload)
        assert r3.status_code == 200, r3.text
        ub = r3.json()
        assert ub["price"] == 6500000
        assert ub["sqm"] == 44
        assert ub["discount_6m"] == 6
        assert ub["discount_12m"] == 11
        # persistence
        r4 = http.get(f"{API}/units/{slug}")
        assert r4.status_code == 200
        assert r4.json()["price"] == 6500000

        # DELETE
        r5 = admin_session.delete(f"{API}/admin/units/{slug}")
        assert r5.status_code == 200
        # confirm gone
        r6 = http.get(f"{API}/units/{slug}")
        assert r6.status_code == 404
        if slug in _created_unit_slugs:
            _created_unit_slugs.remove(slug)

    def test_create_unit_missing_required_fields(self, admin_session):
        r = admin_session.post(f"{API}/admin/units", json={"name": "TEST_Incomplete"})
        assert r.status_code == 422

    def test_update_unit_unknown_slug_404(self, admin_session):
        r = admin_session.put(f"{API}/admin/units/no-such-slug-xyz", json={
            "name": "TEST_Ghost", "type": "1BR",
            "sqm": 30, "floor": 1, "price": 1000000,
            "price_label": "Rp 1.000.000",
            "image": "https://example.com/x.jpg",
        })
        assert r.status_code == 404

    def test_delete_unit_unknown_slug_404(self, admin_session):
        r = admin_session.delete(f"{API}/admin/units/no-such-slug-xyz")
        assert r.status_code == 404

    def test_create_unit_dedups_slug_on_collision(self, admin_session, http):
        """Two units with same name → second should get -2 suffix."""
        base = {
            "name": "TEST_Slug Collision",
            "type": "Studio",
            "sqm": 30, "floor": 2, "price": 4000000,
            "price_label": "Rp 4.000.000",
            "image": "https://example.com/x.jpg",
        }
        r1 = admin_session.post(f"{API}/admin/units", json=base)
        assert r1.status_code == 200
        s1 = r1.json()["slug"]
        _created_unit_slugs.append(s1)
        r2 = admin_session.post(f"{API}/admin/units", json=base)
        assert r2.status_code == 200
        s2 = r2.json()["slug"]
        _created_unit_slugs.append(s2)
        assert s1 != s2
        assert s2.endswith("-2")


# ---------------- Final guard ----------------
def test_zz_seed_units_intact(http):
    """After CRUD tests, the 10 seed units must still exist with expected booked state."""
    r = http.get(f"{API}/units")
    assert r.status_code == 200
    seed_slugs = {
        "manhattan-suite-8a", "manhattan-suite-8b", "manhattan-suite-8c",
        "atlantis-studio-5a", "atlantis-1br-7b", "atlantis-1br-9c",
        "manhattan-3br-15a", "manhattan-3br-18b", "atlantis-2br-11d",
        "manhattan-penthouse-22a",
    }
    present = {u["slug"] for u in r.json()}
    assert seed_slugs.issubset(present), f"missing seeded slugs: {seed_slugs - present}"
    booked = {u["slug"] for u in r.json() if u["is_booked"]}
    assert booked == {"manhattan-suite-8b", "atlantis-1br-9c"}, f"booked changed: {booked}"
