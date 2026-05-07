from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import re
import uuid
import asyncio
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
import resend
from fastapi import FastAPI, APIRouter, Depends, HTTPException, Request, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

# ---------- Setup ----------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGO = "HS256"

resend.api_key = os.environ.get("RESEND_API_KEY", "")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
ADMIN_NOTIFY_EMAIL = os.environ.get("ADMIN_NOTIFY_EMAIL", "")

app = FastAPI(title="PIK2 Residence API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("pik2")

# ---------- Auth helpers ----------
def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)

async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user or user.get("role") != "admin":
        raise HTTPException(status_code=401, detail="Not authorized")
    return user

def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", text or "").strip("-").lower()
    return s or str(uuid.uuid4())[:8]

# ---------- Models ----------
class LoginIn(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: str
    email: str
    name: str
    role: str

class Unit(BaseModel):
    id: str
    slug: str
    name: str
    tower: str
    type: str
    bedrooms: int
    bathrooms: int
    sqm: int
    floor: int
    price: int
    price_label: str
    description: str
    short_desc: str
    image: str
    gallery: List[str] = []
    amenities: List[str] = []
    features: List[str] = []
    floor_plan: str = ""
    is_booked: bool = False
    discount_6m: int = 5    # percent
    discount_12m: int = 10  # percent
    order: int = 0
    address: str = "PIK2, Penjaringan, Jakarta Utara"
    map_url: str = ""
    captions: List[str] = []  # caption per gallery image

class UnitIn(BaseModel):
    name: str
    tower: str = ""
    type: str
    bedrooms: int = 1
    bathrooms: int = 1
    sqm: int
    floor: int
    price: int
    price_label: str
    description: str = ""
    short_desc: str = ""
    image: str
    gallery: List[str] = []
    captions: List[str] = []
    amenities: List[str] = []
    features: List[str] = []
    floor_plan: str = ""
    is_booked: bool = False
    discount_6m: int = 5
    discount_12m: int = 10
    address: str = "PIK2, Penjaringan, Jakarta Utara"
    map_url: str = ""

class ToggleIn(BaseModel):
    is_booked: bool

class ConfigOut(BaseModel):
    whatsapp: str

class LeadIn(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    phone: str = Field(min_length=6, max_length=30)
    email: Optional[EmailStr] = None
    unit_slug: Optional[str] = None
    unit_name: Optional[str] = None
    message: Optional[str] = ""

class Lead(BaseModel):
    id: str
    name: str
    phone: str
    email: Optional[str] = None
    unit_slug: Optional[str] = None
    unit_name: Optional[str] = None
    message: Optional[str] = ""
    status: str = "new"
    created_at: str

class LeadStatusIn(BaseModel):
    status: str  # new | contacted | closed

# ---------- Email helper ----------
def _build_lead_email_html(lead: dict) -> str:
    return f"""
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;color:#0D0D0D">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:40px 0">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #e5e5e5">
        <tr><td style="background:#0D0D0D;padding:28px 32px;color:#fff">
          <h1 style="margin:0;font-size:22px;font-weight:600">PIK2 Residence — Lead Baru</h1>
          <p style="margin:6px 0 0;color:#C9A84C;letter-spacing:.18em;font-size:11px;text-transform:uppercase">New Inquiry</p>
        </td></tr>
        <tr><td style="padding:28px 32px">
          <p style="margin:0 0 18px;color:#444;font-size:14px;line-height:1.6">
            Anda baru saja menerima inquiry baru dari calon penyewa di website PIK2 Residence.
          </p>
          <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:14px">
            <tr><td style="background:#F5F5F5;width:130px;color:#888;text-transform:uppercase;font-size:11px;letter-spacing:.1em">Nama</td><td><strong>{lead.get('name','-')}</strong></td></tr>
            <tr><td style="background:#F5F5F5;color:#888;text-transform:uppercase;font-size:11px;letter-spacing:.1em">Nomor HP</td><td><a href="https://wa.me/{re.sub(r'[^0-9]','',lead.get('phone',''))}" style="color:#C9A84C;text-decoration:none">{lead.get('phone','-')}</a></td></tr>
            <tr><td style="background:#F5F5F5;color:#888;text-transform:uppercase;font-size:11px;letter-spacing:.1em">Email</td><td>{lead.get('email') or '-'}</td></tr>
            <tr><td style="background:#F5F5F5;color:#888;text-transform:uppercase;font-size:11px;letter-spacing:.1em">Unit</td><td>{lead.get('unit_name') or '-'}</td></tr>
            <tr><td style="background:#F5F5F5;color:#888;text-transform:uppercase;font-size:11px;letter-spacing:.1em;vertical-align:top">Pesan</td><td>{lead.get('message') or '-'}</td></tr>
            <tr><td style="background:#F5F5F5;color:#888;text-transform:uppercase;font-size:11px;letter-spacing:.1em">Waktu</td><td>{lead.get('created_at','-')}</td></tr>
          </table>
        </td></tr>
        <tr><td style="background:#0D0D0D;padding:18px 32px;color:#888;font-size:12px;text-align:center">
          PIK2 Residence Lead Notification · <span style="color:#C9A84C">Luxury Living at PIK2</span>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
"""

async def send_lead_notification(lead: dict):
    if not resend.api_key or not ADMIN_NOTIFY_EMAIL:
        logger.warning("Resend not configured; skip email")
        return
    params = {
        "from": SENDER_EMAIL,
        "to": [ADMIN_NOTIFY_EMAIL],
        "subject": f"[PIK2] Lead baru: {lead.get('name','-')} · {lead.get('unit_name') or 'Umum'}",
        "html": _build_lead_email_html(lead),
    }
    try:
        result = await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Lead email sent: {result}")
    except Exception as e:
        logger.error(f"Email send failed: {e}")

# ---------- Routes: Public ----------
@api.get("/")
async def root():
    return {"message": "PIK2 Residence API"}

@api.get("/config", response_model=ConfigOut)
async def get_config():
    return {"whatsapp": os.environ.get("WHATSAPP_NUMBER", "6282117371668")}

@api.get("/units", response_model=List[Unit])
async def list_units():
    units = await db.units.find({}, {"_id": 0}).sort("order", 1).to_list(100)
    return units

@api.get("/units/{slug}", response_model=Unit)
async def get_unit(slug: str):
    unit = await db.units.find_one({"slug": slug}, {"_id": 0})
    if not unit:
        raise HTTPException(404, "Unit not found")
    return unit

@api.post("/leads", response_model=Lead)
async def create_lead(body: LeadIn):
    doc = body.model_dump()
    doc.update({
        "id": str(uuid.uuid4()),
        "status": "new",
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    await db.leads.insert_one(doc)
    response_doc = {k: v for k, v in doc.items() if k != "_id"}
    # fire and forget email
    asyncio.create_task(send_lead_notification(response_doc))
    return response_doc

# ---------- Routes: Auth ----------
@api.post("/auth/login", response_model=UserOut)
async def login(body: LoginIn, response: Response):
    email = body.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Email atau password salah")
    token = create_access_token(user["id"], user["email"])
    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=43200,
        path="/",
    )
    return {"id": user["id"], "email": user["email"], "name": user["name"], "role": user["role"]}

@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}

@api.get("/auth/me", response_model=UserOut)
async def me(user=Depends(get_current_admin)):
    return user

# ---------- Routes: Admin Units ----------
@api.patch("/admin/units/{slug}/toggle", response_model=Unit)
async def toggle_unit(slug: str, body: ToggleIn, user=Depends(get_current_admin)):
    result = await db.units.find_one_and_update(
        {"slug": slug},
        {"$set": {"is_booked": body.is_booked}},
        return_document=True,
        projection={"_id": 0},
    )
    if not result:
        raise HTTPException(404, "Unit not found")
    return result

@api.post("/admin/units", response_model=Unit)
async def create_unit(body: UnitIn, user=Depends(get_current_admin)):
    doc = body.model_dump()
    base_slug = slugify(doc["name"])
    slug = base_slug
    n = 2
    while await db.units.find_one({"slug": slug}):
        slug = f"{base_slug}-{n}"
        n += 1
    last = await db.units.find_one({}, sort=[("order", -1)], projection={"order": 1})
    next_order = (last.get("order", 0) if last else 0) + 1
    doc.update({"id": str(uuid.uuid4()), "slug": slug, "order": next_order})
    await db.units.insert_one(doc)
    return {k: v for k, v in doc.items() if k != "_id"}

@api.put("/admin/units/{slug}", response_model=Unit)
async def update_unit(slug: str, body: UnitIn, user=Depends(get_current_admin)):
    update = body.model_dump()
    result = await db.units.find_one_and_update(
        {"slug": slug},
        {"$set": update},
        return_document=True,
        projection={"_id": 0},
    )
    if not result:
        raise HTTPException(404, "Unit not found")
    return result

@api.delete("/admin/units/{slug}")
async def delete_unit(slug: str, user=Depends(get_current_admin)):
    result = await db.units.delete_one({"slug": slug})
    if result.deleted_count == 0:
        raise HTTPException(404, "Unit not found")
    return {"ok": True}

# ---------- Routes: Admin Leads ----------
@api.get("/admin/leads", response_model=List[Lead])
async def list_leads(user=Depends(get_current_admin)):
    leads = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return leads

@api.patch("/admin/leads/{lead_id}", response_model=Lead)
async def update_lead_status(lead_id: str, body: LeadStatusIn, user=Depends(get_current_admin)):
    if body.status not in ("new", "contacted", "closed"):
        raise HTTPException(400, "Invalid status")
    result = await db.leads.find_one_and_update(
        {"id": lead_id},
        {"$set": {"status": body.status}},
        return_document=True,
        projection={"_id": 0},
    )
    if not result:
        raise HTTPException(404, "Lead not found")
    return result

@api.delete("/admin/leads/{lead_id}")
async def delete_lead(lead_id: str, user=Depends(get_current_admin)):
    r = await db.leads.delete_one({"id": lead_id})
    if r.deleted_count == 0:
        raise HTTPException(404, "Lead not found")
    return {"ok": True}

# ---------- Seed Data ----------
SEED_UNITS = [
    {
        "slug": "manhattan-suite-8a",
        "name": "The Manhattan Suite — Unit 8A",
        "tower": "Tower Atlantis",
        "type": "2BR", "bedrooms": 2, "bathrooms": 2, "sqm": 95, "floor": 12,
        "price": 8500000, "price_label": "Rp 8.500.000",
        "short_desc": "City view · Fully furnished · Free parking",
        "description": "Hunian premium dengan pemandangan kota Jakarta yang spektakuler. Dilengkapi furnitur kelas atas, smart lock, dan akses eksklusif ke fasilitas tower.",
        "image": "https://images.unsplash.com/photo-1638454795595-0a0abf68614d?w=1600&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1638454795595-0a0abf68614d?w=1600&q=80",
            "https://images.unsplash.com/photo-1638454668466-e8dbd5462f20?w=1600&q=80",
            "https://images.unsplash.com/photo-1715985160053-d339e8b6eb94?w=1600&q=80",
        ],
        "amenities": ["Smart Lock", "Infinity Pool Access", "Premium Furniture", "City View", "Bath Room", "Smart Parking"],
        "features": ["High Floor", "City View", "Fully Furnished"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 1, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "manhattan-suite-8b",
        "name": "The Manhattan Suite — Unit 8B", "tower": "Tower Atlantis",
        "type": "2BR", "bedrooms": 2, "bathrooms": 2, "sqm": 96, "floor": 12,
        "price": 8500000, "price_label": "Rp 8.500.000",
        "short_desc": "Skyline view · Smart home · Premium kitchen",
        "description": "Apartemen mewah dengan tata letak terbuka, jendela floor-to-ceiling, dan dapur premium yang siap memanjakan setiap momen.",
        "image": "https://images.unsplash.com/photo-1715985160053-d339e8b6eb94?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1715985160053-d339e8b6eb94?w=1600&q=80"],
        "amenities": ["Smart Lock", "Sky Lounge", "Premium Furniture"],
        "features": ["High Floor", "Skyline View", "Smart Home"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": True, "order": 2, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "manhattan-suite-8c",
        "name": "The Manhattan Suite — Unit 8C", "tower": "Tower Atlantis",
        "type": "2BR", "bedrooms": 2, "bathrooms": 2, "sqm": 95, "floor": 12,
        "price": 8500000, "price_label": "Rp 8.500.000",
        "short_desc": "Garden view · Working space · Fully furnished",
        "description": "Hunian dengan suasana tenang menghadap taman tropis. Dilengkapi area kerja, dapur premium, dan dua kamar tidur ber-AC.",
        "image": "https://images.unsplash.com/photo-1638454668466-e8dbd5462f20?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1638454668466-e8dbd5462f20?w=1600&q=80"],
        "amenities": ["Smart Lock", "Garden View", "Premium Furniture"],
        "features": ["Garden View", "Working Space", "Fully Furnished"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 3, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "atlantis-studio-5a",
        "name": "Atlantis Studio — Unit 5A", "tower": "Tower Atlantis",
        "type": "Studio", "bedrooms": 1, "bathrooms": 1, "sqm": 32, "floor": 5,
        "price": 5500000, "price_label": "Rp 5.500.000",
        "short_desc": "Cozy studio · City view · Fully furnished",
        "description": "Studio elegan dengan tata letak efisien. Ideal untuk profesional muda yang mencari kenyamanan di tengah PIK2.",
        "image": "https://images.unsplash.com/photo-1720970228640-ac22842d782a?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1720970228640-ac22842d782a?w=1600&q=80"],
        "amenities": ["Smart Lock", "Pool Access", "Premium Furniture"],
        "features": ["Smart Layout", "City View", "Fully Furnished"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 4, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "atlantis-1br-7b",
        "name": "Atlantis Loft — Unit 7B", "tower": "Tower Atlantis",
        "type": "1BR", "bedrooms": 1, "bathrooms": 1, "sqm": 45, "floor": 7,
        "price": 6800000, "price_label": "Rp 6.800.000",
        "short_desc": "Loft style · Sky view · Smart home",
        "description": "Hunian loft dengan langit-langit tinggi dan jendela besar. Sentuhan industrial-luxury yang menenangkan.",
        "image": "https://images.unsplash.com/photo-1769690399055-6cac5380d470?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1769690399055-6cac5380d470?w=1600&q=80"],
        "amenities": ["Smart Lock", "Pool Access", "High Ceiling"],
        "features": ["Loft Style", "Sky View", "Smart Home"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 5, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "atlantis-1br-9c",
        "name": "Atlantis Suite — Unit 9C", "tower": "Tower Atlantis",
        "type": "1BR", "bedrooms": 1, "bathrooms": 1, "sqm": 48, "floor": 9,
        "price": 7200000, "price_label": "Rp 7.200.000",
        "short_desc": "Premium 1BR · Pool view · Workspace",
        "description": "Apartemen 1BR dengan pemandangan kolam renang dan area workspace yang luas.",
        "image": "https://images.unsplash.com/photo-1774175927628-40e82ee8fe13?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1774175927628-40e82ee8fe13?w=1600&q=80"],
        "amenities": ["Smart Lock", "Pool View", "Workspace"],
        "features": ["Pool View", "Workspace", "Fully Furnished"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": True, "order": 6, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "manhattan-3br-15a",
        "name": "Manhattan Grand — Unit 15A", "tower": "Tower Manhattan",
        "type": "3BR", "bedrooms": 3, "bathrooms": 3, "sqm": 130, "floor": 15,
        "price": 14500000, "price_label": "Rp 14.500.000",
        "short_desc": "3 kamar · Sky lounge · Family living",
        "description": "Hunian keluarga premium dengan tiga kamar tidur, ruang keluarga lapang, dan akses ke sky lounge eksklusif.",
        "image": "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=1600&q=80"],
        "amenities": ["Smart Lock", "Sky Lounge", "3 Bedrooms"],
        "features": ["Family Friendly", "Sky Lounge", "Spacious Living"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 7, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "manhattan-3br-18b",
        "name": "Manhattan Crown — Unit 18B", "tower": "Tower Manhattan",
        "type": "3BR", "bedrooms": 3, "bathrooms": 3, "sqm": 135, "floor": 18,
        "price": 15800000, "price_label": "Rp 15.800.000",
        "short_desc": "Top floor · Panoramic view · Premium",
        "description": "Hunian premium di lantai atas dengan pemandangan panoramik PIK2 dan laut.",
        "image": "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80"],
        "amenities": ["Smart Lock", "Panoramic View", "Sky Lounge"],
        "features": ["Top Floor", "Panoramic View", "Premium"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 8, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "atlantis-2br-11d",
        "name": "Atlantis Twin — Unit 11D", "tower": "Tower Atlantis",
        "type": "2BR", "bedrooms": 2, "bathrooms": 2, "sqm": 78, "floor": 11,
        "price": 9200000, "price_label": "Rp 9.200.000",
        "short_desc": "Twin bedroom · Sea view · Premium",
        "description": "Apartemen 2BR dengan dua kamar setara, ideal untuk roommate atau small family.",
        "image": "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1600&q=80"],
        "amenities": ["Smart Lock", "Sea View", "Twin Bedroom"],
        "features": ["Sea View", "Twin Bedroom", "Fully Furnished"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 9, "discount_6m": 5, "discount_12m": 10,
    },
    {
        "slug": "manhattan-penthouse-22a",
        "name": "Manhattan Penthouse — Unit 22A", "tower": "Tower Manhattan",
        "type": "Penthouse", "bedrooms": 4, "bathrooms": 4, "sqm": 220, "floor": 22,
        "price": 28000000, "price_label": "Rp 28.000.000",
        "short_desc": "Penthouse · Private terrace · Ultra luxury",
        "description": "Penthouse paling eksklusif di PIK2 dengan teras pribadi, jacuzzi outdoor, dan pemandangan 360°.",
        "image": "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&q=80",
        "gallery": ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1600&q=80"],
        "amenities": ["Private Terrace", "Outdoor Jacuzzi", "Wine Cellar"],
        "features": ["Penthouse", "Private Terrace", "Ultra Luxury"],
        "floor_plan": "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1200&q=80",
        "is_booked": False, "order": 10, "discount_6m": 7, "discount_12m": 12,
    },
]

async def seed_admin():
    email = os.environ.get("ADMIN_EMAIL", "admin@pik2residence.com").lower()
    password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": email,
            "name": "PIK2 Admin",
            "role": "admin",
            "password_hash": hash_password(password),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info(f"Admin seeded: {email}")
    elif not verify_password(password, existing["password_hash"]):
        await db.users.update_one(
            {"email": email},
            {"$set": {"password_hash": hash_password(password)}},
        )
        logger.info("Admin password updated from env")

async def seed_units():
    count = await db.units.count_documents({})
    if count == 0:
        docs = []
        for u in SEED_UNITS:
            docs.append({**u, "id": str(uuid.uuid4())})
        await db.units.insert_many(docs)
        logger.info(f"Seeded {len(docs)} units")
    else:
        # Backfill discount fields if missing on existing docs
        await db.units.update_many(
            {"discount_6m": {"$exists": False}},
            {"$set": {"discount_6m": 5, "discount_12m": 10}},
        )
        # Backfill address + captions
        default_captions = ["Living Room", "Kamar Tidur", "Dapur"]
        async for u in db.units.find({"$or": [
            {"address": {"$exists": False}},
            {"captions": {"$exists": False}},
        ]}, {"_id": 0, "slug": 1, "gallery": 1}):
            gallery = u.get("gallery", [])
            caps = default_captions[: len(gallery)] if gallery else []
            await db.units.update_one(
                {"slug": u["slug"]},
                {"$set": {
                    "address": "PIK2, Penjaringan, Jakarta Utara",
                    "map_url": "",
                    "captions": caps,
                }},
            )

@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.units.create_index("slug", unique=True)
    await db.leads.create_index("created_at")
    await seed_admin()
    await seed_units()

@app.on_event("shutdown")
async def on_shutdown():
    client.close()

# ---------- Mount ----------
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    # Vercel preview/prod + local dev.
    # NOTE: When allow_credentials=True, "*" is not a valid CORS allow-origins value.
    allow_origins=[
        origin
        for origin in [
            os.environ.get("FRONTEND_URL"),
            "http://localhost:3000",
            "http://127.0.0.1:3000",
        ]
        if origin and origin != "*"
    ],
    allow_origin_regex=r"^https://.*\.vercel\.app$",
    allow_methods=["*"],
    allow_headers=["*"],
)
