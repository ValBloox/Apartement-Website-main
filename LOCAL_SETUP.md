# Setup Local Development Environment

Dokumentasi ini menjelaskan cara menjalankan Apartment Website secara local dengan backend dan frontend.

## Prerequisites

Pastikan Anda sudah menginstall:

1. **Node.js** (v16 atau lebih baru)
   - Download: https://nodejs.org/
   - Verifikasi: `node --version` dan `npm --version`

2. **Python** (v3.8 atau lebih baru)
   - Download: https://www.python.org/downloads/
   - Verifikasi: `python --version`

3. **MongoDB** (Optional - gunakan cloud atau local)
   - Untuk local: https://www.mongodb.com/try/download/community
   - Atau gunakan MongoDB Atlas: https://www.mongodb.com/cloud/atlas

---

## Setup Backend

### 1. Navigasi ke folder backend
```bash
cd backend
```

### 2. Buat virtual environment
```bash
python -m venv venv
```

### 3. Aktifkan virtual environment
**Windows (Command Prompt):**
```bash
venv\Scripts\activate
```

**Windows (PowerShell):**
```bash
.\venv\Scripts\Activate.ps1
```

**Mac/Linux:**
```bash
source venv/bin/activate
```

### 4. Install dependencies
```bash
pip install -r requirements.txt
```

### 5. Setup environment variables
- Copy `.env.example` ke `.env`
- Edit `.env` dengan konfigurasi Anda:

```bash
# Windows
copy .env.example .env
```

Isi nilai-nilai berikut di `.env`:
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=pik2_residence
JWT_SECRET=your-secret-key-here-12345
```

### 6. Jalankan backend
```bash
python server.py
```
atau
```bash
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

Backend akan berjalan di: **http://localhost:8000**
API docs tersedia di: **http://localhost:8000/docs**

---

## Setup Frontend

### 1. Navigasi ke folder frontend
```bash
cd frontend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment variables
File `.env.local` sudah ada dengan konfigurasi:
```
REACT_APP_BACKEND_URL=http://localhost:8000
```

### 4. Jalankan frontend
```bash
npm start
```

Frontend akan berjalan di: **http://localhost:3000**

---

## MongoDB Setup (Jika menggunakan local)

### Option 1: Using MongoDB Community (Local)
1. Download dan install MongoDB Community Edition
2. Buat data directory: `C:\data\db` (Windows) atau `/data/db` (Mac/Linux)
3. Jalankan MongoDB:
   ```bash
   mongod
   ```
4. Gunakan connection string: `mongodb://localhost:27017`

### Option 2: Using MongoDB Atlas (Cloud)
1. Buat akun di https://www.mongodb.com/cloud/atlas
2. Buat database cluster
3. Dapatkan connection string (format: `mongodb+srv://username:password@cluster.mongodb.net/database`)
4. Update `MONGO_URL` di file `.env` dengan connection string Anda

---

## Running Everything (Complete Setup)

### Terminal 1 - Backend
```bash
cd backend
venv\Scripts\activate  # (atau sesuai OS Anda)
python server.py
```

### Terminal 2 - Frontend
```bash
cd frontend
npm start
```

### Terminal 3 (Optional) - MongoDB
```bash
mongod
```

Setelah semua berjalan, akses aplikasi di: **http://localhost:3000**

---

## Troubleshooting

### Backend tidak terhubung ke MongoDB
- Pastikan MongoDB running
- Verifikasi connection string di `.env`
- Check MongoDB logs untuk error details

### Frontend tidak terhubung ke Backend
- Pastikan backend sedang berjalan di port 8000
- Verifikasi `REACT_APP_BACKEND_URL` di `.env.local`
- Check browser console (F12) untuk error messages
- Check CORS configuration di `backend/server.py`

### Port sudah terpakai
**Change Backend Port:**
```bash
uvicorn server:app --reload --port 8001
```
Update `REACT_APP_BACKEND_URL` ke `http://localhost:8001`

**Change Frontend Port:**
```bash
PORT=3001 npm start
```

### Dependencies error
```bash
# Backend
pip install -r requirements.txt --upgrade

# Frontend
npm install
npm audit fix
```

---

## API Documentation

Setelah backend running, akses dokumentasi API:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

---

## Development Tips

1. **Hot Reload**: 
   - Frontend: Otomatis reload saat file berubah
   - Backend: Gunakan `--reload` flag saat menjalankan uvicorn

2. **Debug**:
   - Frontend: Buka DevTools (F12) di browser
   - Backend: Check terminal output untuk logs

3. **Testing**:
   - Backend: `pytest tests/`
   - Frontend: `npm test`

---

## Next Steps

- Baca [README.md](./README.md) untuk info project lebih lanjut
- Check [design_guidelines.json](./design_guidelines.json) untuk UI guidelines
- Lihat [memory/PRD.md](./memory/PRD.md) untuk product requirements
