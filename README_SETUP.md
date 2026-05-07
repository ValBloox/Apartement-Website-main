# 🎉 SETUP SELESAI! - Dokumentasi Lengkap

## ✅ Yang Sudah Dikerjakan

- ✓ Backend Python dependencies installed
- ✓ Frontend Node.js dependencies installed  
- ✓ All imports verified & working
- ✓ Environment files configured
- ✓ Both venv & node_modules ready
- ✓ date-fns compatibility fixed
- ✓ emergentintegrations package issue resolved

---

## 🚀 Cara Menjalankan Aplikasi

### STEP 1: MongoDB (Pilih Salah Satu)

**Option A: Local MongoDB** (Recommended)
```powershell
# Download dari: https://www.mongodb.com/try/download/community
# Install & jalankan
mongod --version  # Verify
Start-Service MongoDB  # Start service
```

**Option B: MongoDB Atlas** (Cloud - Tanpa Install)
1. Buat account: https://www.mongodb.com/cloud/atlas
2. Buat cluster gratis
3. Copy connection string
4. Paste ke `backend/.env`:
   ```
   MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/pik2_residence
   ```

### STEP 2: Jalankan Backend (PowerShell Terminal 1)

```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\backend
. venv\Scripts\Activate.ps1
python server.py
```

Harusnya keluar:
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

### STEP 3: Jalankan Frontend (PowerShell Terminal 2)

```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\frontend
npm start
```

Harusnya:
- Browser otomatis buka http://localhost:3000
- Compiled successfully message di terminal

---

## 🌐 Akses Aplikasi

Setelah semua jalan:

| Item | URL |
|------|-----|
| **Frontend App** | http://localhost:3000 |
| **Backend API** | http://localhost:8000 |
| **API Documentation** | http://localhost:8000/docs |
| **API ReDoc** | http://localhost:8000/redoc |

---

## 📝 Jika Ingin Pakai Live Server

Alih-alih `npm start`, gunakan:

```powershell
# Build frontend sekali
cd frontend
npm run build

# Kemudian di VS Code:
# - Buka: frontend/build/index.html
# - Klik kanan → "Open with Live Server"
# - Akan membuka di http://localhost:5500
```

⚠️ **Catatan:** Dengan Live Server, setiap perubahan kode harus rebuild manual. Gunakan `npm start` lebih baik untuk development!

---

## 🔧 Konfigurasi Environment Variables

### backend/.env (Sudah ada)
```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=pik2_residence
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
FRONTEND_URL=http://localhost:3000
RESEND_API_KEY=
SENDER_EMAIL=noreply@example.com
ADMIN_NOTIFY_EMAIL=admin@example.com
DEBUG=True
```

### frontend/.env.local (Sudah ada)
```env
REACT_APP_BACKEND_URL=http://localhost:8000
```

---

## ❌ Jika Ada Error

### MongoDB Error
```
ERROR: Could not connect to MongoDB at mongodb://localhost:27017
```
**Solusi:**
- Install MongoDB
- Jalankan: `Start-Service MongoDB`
- Atau gunakan MongoDB Atlas

### Port 3000 Already in Use
```powershell
PORT=3001 npm start
```

### Port 8000 Already in Use
```powershell
cd backend
. venv\Scripts\Activate.ps1
uvicorn server:app --port 8001 --reload
```

### Cannot Activate venv
```powershell
# Cek apakah venv ada
Test-Path backend\venv

# Jika tidak ada, buat baru
cd backend
python -m venv venv
. venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### npm start Error
```powershell
cd frontend
npm cache clean --force
npm install
npm start
```

---

## 📁 Struktur Project

```
Apartement-Website-main/
├── backend/
│   ├── .env              ← MongoDB & JWT config
│   ├── .env.example
│   ├── server.py         ← Backend app
│   ├── requirements.txt   ← Python packages
│   ├── venv/            ← Virtual environment ✓
│   └── tests/
├── frontend/
│   ├── .env.local        ← API URL config  
│   ├── package.json
│   ├── src/
│   ├── node_modules/     ← Dependencies ✓
│   └── public/
├── GET_RUNNING.md        ← START HERE!
├── MONGODB_SETUP.md
├── FRONTEND_SETUP.md
└── LOCAL_SETUP.md
```

---

## 🎯 Development Workflow

1. **Edit code** dalam:
   - `frontend/src/` untuk frontend
   - `backend/server.py` untuk backend

2. **Frontend auto-reload:**
   - Saat `npm start` jalan, perubahan file otomatis refresh browser

3. **Backend auto-reload:**
   - Jalankan dengan flag `--reload` atau gunakan `python server.py`

4. **Check logs:**
   - Frontend: Lihat browser console (F12)
   - Backend: Lihat terminal output

---

## 📚 Dokumentasi Lengkap

- **`GET_RUNNING.md`** ← **START HERE!**
- `LOCAL_SETUP.md` - Panduan detail
- `MONGODB_SETUP.md` - Setup MongoDB
- `FRONTEND_SETUP.md` - Frontend options
- `RUNNING_APP.md` - Running commands
- `SETUP_SUMMARY.md` - Ringkasan setup
- `QUICKSTART.md` - Quick reference

---

## ✨ Checklist Final

Sebelum start, pastikan:

- [ ] MongoDB installed or configured (Atlas)
- [ ] Bisa activate venv: `. backend\venv\Scripts\Activate.ps1`
- [ ] Bisa import packages: `python -c "import fastapi"`
- [ ] npm installed: `npm -v`
- [ ] `frontend/node_modules` folder exists
- [ ] `.env` files ada di backend dan frontend

---

## 🎉 Siap Mulai!

**Jalankan ini:**

```powershell
# Terminal 1
cd backend
. venv\Scripts\Activate.ps1
python server.py

# Terminal 2
cd frontend
npm start
```

**Open: http://localhost:3000**

**API Docs: http://localhost:8000/docs**

---

## 💡 Tips

1. Keep both terminals open saat development
2. Jangan tutup terminal backend/frontend saat development
3. Gunakan `Ctrl+C` untuk stop server
4. Browser console (F12) sangat membantu debug frontend
5. Backend logs di terminal sangat membantu debug API

---

**🚀 Ready to code? GO!**

