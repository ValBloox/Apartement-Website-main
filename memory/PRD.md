# PIK2 Residence — Product Requirements Document

## Original Problem Statement
Sophisticated, luxury single-page landing website for **PIK2 Residence** — a premium
apartment rental service offering 10 exclusive units in PIK2, Jakarta. Strict monochrome
palette (white / charcoal black) with gold accent. Editorial serif headings + clean sans
body. WhatsApp deep-linked booking flow + admin booking-status toggle.

## User Choices (from clarification)
- **Theme**: Light + Dark mode toggle (both)
- **WhatsApp**: `082117371668` (intl: `6282117371668`)
- **Unit detail**: separate page with floor plan
- **Backend**: admin panel with login (JWT)
- **Photos**: Unsplash luxury stock

## Architecture
- **Backend**: FastAPI + MongoDB (motor) + bcrypt + PyJWT (httpOnly cookies, 12h access)
- **Frontend**: React 19 + Tailwind + react-router 7 + axios + lucide-react
- **Theme**: CSS variables, `class="dark"` strategy, persisted to localStorage
- **Auth**: Single admin role, seeded from env on startup

## Implemented (2026-02-03)
- Backend (`server.py`):
  - Public: `GET /api/units`, `GET /api/units/{slug}`, `GET /api/config`
  - Auth: `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
  - Admin: `PATCH /api/admin/units/{slug}/toggle`
  - Seeds 10 luxury units + admin user on startup (idempotent)
  - 2 units pre-seeded as `is_booked=true` for visual demo
- Frontend pages: `/`, `/unit/:slug`, `/admin/login`, `/admin`
- Landing sections: Sticky Navbar (theme toggle), Hero (diagonal split), Trust Bar,
  Unit Grid (filter pills, 10 cards, B&W→color hover, status badges),
  USP, Location (grayscale Maps), Testimonials (auto-scroll marquee), CTA Banner, Footer
- Unit Detail: photo gallery, sticky price card, WhatsApp + Survey CTAs, amenities grid,
  floor plan, unit specs
- Admin Dashboard: row table, in-place toggle, logout
- Mobile floating WhatsApp button
- WhatsApp deep links with per-unit pre-filled message

## Tested
- Backend: 17/17 pytest cases passed (auth, public, admin gate, persistence, seed state)
- Frontend: visual screenshots verified (light + dark, units grid, detail, admin login + dashboard)

## Personas
- **Calon penyewa (primary)**: ingin lihat unit, foto, harga, langsung WA
- **Admin (PIK2 staff)**: ingin update status booking unit cepat tanpa ngoprek code
- **Pengiklan / referral**: bagikan link unit detail langsung ke prospek

## Backlog (P1)
- Multi-photo upload via admin dashboard
- Unit edit/create/delete (currently seeded only)
- Email notification on booking inquiry (Resend/SendGrid)
- Real Google Maps API key for branded marker

## Backlog (P2)
- Multi-language (EN/ID toggle)
- Filter by price range / floor / amenities
- Save to favorites (localStorage)
- Booking calendar (move from WhatsApp-only)

## Iteration 2 (2026-02-03)
- Lead capture modal (Nama/HP/Email/Pesan) → POST /api/leads → submit then redirect to WA
- Resend email notification on every new lead → admin@pik2residence-notify
- Admin Dashboard: tabs (Status Booking · Kelola Unit · Lead Inbox)
- Admin CRUD unit (POST/PUT/DELETE /api/admin/units), form with all fields incl. discount %
- Lead Inbox with status (new/contacted/closed), in-place WA chat link, delete
- Rent calculator (3/6/12 bulan dengan diskon configurable per unit) — visible on landing card + detail page
- Backend: 17/17 iter1 tests still pass; iter2 test suite written (`/app/backend/tests/test_pik2_iter2.py`)

## Iteration 3 (2026-02-03)
- Unit address field + "Buka di Google Maps" button on detail page (auto-search by name+address)
- Per-photo captions (e.g. Living Room, Kamar Tidur, Dapur) overlay on gallery main image + thumbnails
- Admin form: address + map_url + captions textarea (1 caption per baris urut sesuai gallery)
- Backfill migration: existing units auto-get default address + 3 generic captions
