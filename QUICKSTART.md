# 🚀 Quick Start Guide - Apartment Website

**Siap menjalankan project ini locally?** Ikuti langkah-langkah di bawah ini!

---

## ⚡ Super Quick Start (5 menit)

### 1️⃣ Pra-Syarat
Pastikan sudah install:
- ✅ Node.js (https://nodejs.org/) - cek: `node -v`
- ✅ Python 3.8+ (https://python.org/) - cek: `python -v`
- ✅ MongoDB (local atau cloud) - pilih salah satu:
  - **Local:** Download dari https://www.mongodb.com/try/download/community
  - **Cloud:** Setup di https://www.mongodb.com/cloud/atlas (gratis)

### 2️⃣ Jalankan Setup Script
**Windows (Command Prompt):**
```bash
setup.bat
```

**Mac/Linux:**
```bash
bash setup.sh
```

*Script ini akan otomatis install semua dependencies untuk backend dan frontend.*

### 3️⃣ Buka 2 Terminal Terpisah

**Terminal 1 - Backend:**
```bash
run-backend.bat  (Windows)
bash run-backend.sh  (Mac/Linux)
```

**Terminal 2 - Frontend:**
```bash
run-frontend.bat  (Windows)
bash run-frontend.sh  (Mac/Linux)
```

✨ **Selesai!** Buka browser ke **http://localhost:3000**

---

## 📝 Manual Setup (Jika script tidak bekerja)

### Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate
# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run
python server.py
```

Backend akan jalan di: **http://localhost:8000**  
API Documentation: **http://localhost:8000/docs**

### Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Run
npm start
```

Frontend akan jalan di: **http://localhost:3000**

---

## 🗄️ MongoDB Setup

### Option 1: Local MongoDB
```bash
# Windows
mongod

# Mac/Linux
brew install mongodb-community
mongod
```

### Option 2: MongoDB Atlas (Cloud)
1. Buat account di https://www.mongodb.com/cloud/atlas
2. Buat cluster (free tier tersedia)
3. Copy connection string
4. Update di `backend/.env`:
   ```
   MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/database
   ```

---

## 🔗 URLs Untuk Access

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| API Docs | http://localhost:8000/docs |
| API ReDoc | http://localhost:8000/redoc |

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Backend error "MONGO_URL not found" | Pastikan `.env` ada di folder `backend/` dengan isi yang benar |
| Port 8000 sudah terpakai | Jalankan: `uvicorn server:app --port 8001` |
| Port 3000 sudah terpakai | Jalankan: `PORT=3001 npm start` |
| Frontend error saat API call | Pastikan backend running dan `REACT_APP_BACKEND_URL` benar di `frontend/.env.local` |
| Virtual environment error | Buat ulang: `python -m venv venv` |

---

## ✅ Checklist Sebelum Mulai

- [ ] Node.js terinstall
- [ ] Python 3.8+ terinstall
- [ ] MongoDB running atau MongoDB Atlas siap
- [ ] File `.env` ada di `backend/`
- [ ] File `.env.local` ada di `frontend/`
- [ ] Dependencies sudah diinstall (npm install & pip install)

---

## 📚 Dokumentasi Lebih Lengkap

Untuk setup lebih detail, lihat: [LOCAL_SETUP.md](./LOCAL_SETUP.md)

---

## 🎯 Next Steps

1. Buka http://localhost:3000 di browser
2. Explore aplikasi
3. Check API docs di http://localhost:8000/docs
4. Baca product requirements di `memory/PRD.md`
5. Happy coding! 🎉

