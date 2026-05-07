# ⚡ FINAL: How to Run Your Application

## ✅ Preparation Done!

- ✓ Python dependencies installed
- ✓ Node.js dependencies installed
- ✓ Environment files configured
- ✓ Backend venv created

**Now you just need MongoDB & run!**

---

## 📦 MongoDB Setup (One-Time Only)

### Option 1: Local MongoDB (Recommended) ⭐

1. **Download MongoDB Community:**
   https://www.mongodb.com/try/download/community
   - Select: Windows MSI
   - Click Download

2. **Run installer:**
   - Double-click `.msi` file
   - Follow wizard
   - Choose "Install MongoDB as a Service"

3. **Verify:**
   ```powershell
   mongod --version
   Start-Service MongoDB
   ```

4. **Check if running:**
   ```powershell
   Get-Service MongoDB
   ```
   Should show: `Running`

### Option 2: MongoDB Atlas (Cloud) - No Install

1. Visit: https://www.mongodb.com/cloud/atlas
2. Create account (free)
3. Create cluster (free tier available)
4. Copy connection string
5. Update `backend/.env`:
   ```
   MONGO_URL=mongodb+srv://user:password@cluster0.xxxxx.mongodb.net/pik2_residence
   ```

---

## 🚀 How to Run

### Method 1: npm start (Best for Development)

**Open PowerShell Terminal 1:**
```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\backend
. venv\Scripts\Activate.ps1
python server.py
```

**Open PowerShell Terminal 2:**
```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\frontend
npm start
```

**Result:**
- Frontend opens at: http://localhost:3000 (auto-reload on changes)
- Backend at: http://localhost:8000
- API Docs: http://localhost:8000/docs

✅ **This is the EASIEST way!**

---

### Method 2: Live Server + Build

**Step 1: Build Frontend**
```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\frontend
npm run build
```

**Step 2: Start Backend (Terminal 1)**
```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\backend
. venv\Scripts\Activate.ps1
python server.py
```

**Step 3: Open Frontend with Live Server**
- In VS Code Explorer
- Right-click: `frontend/build/index.html`
- Select: "Open with Live Server"

**Result:**
- Frontend at: http://localhost:5500
- Backend at: http://localhost:8000

⚠️ **Note:** Requires rebuild for each change (slower)

---

## 🎯 Quick Command Reference

```powershell
# Activate backend venv (Windows)
cd backend
. venv\Scripts\Activate.ps1

# Start backend
python server.py

# Start frontend (Terminal 2)
cd frontend
npm start

# Build frontend (for Live Server)
npm run build

# Check MongoDB service
Get-Service MongoDB
Start-Service MongoDB

# Stop server
Ctrl + C

# Deactivate venv
deactivate
```

---

## ✨ What to Expect When Running

### Terminal 1 - Backend
```
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

### Terminal 2 - Frontend
```
Compiled successfully!

You can now view frontend in the browser.

  Local:        http://localhost:3000
```

### Browser
- Opens http://localhost:3000 automatically
- Should show the Apartment Website UI

---

## 🔗 Access Your Application

| Item | URL | Purpose |
|------|-----|---------|
| Frontend | http://localhost:3000 | Main app |
| Backend API | http://localhost:8000 | API server |
| API Documentation | http://localhost:8000/docs | Test endpoints |
| API ReDoc | http://localhost:8000/redoc | Alternative docs |

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| **Backend error "mongod"** | Start MongoDB: `Start-Service MongoDB` |
| **Port 3000 in use** | Run: `PORT=3001 npm start` |
| **Port 8000 in use** | Change in backend folder: `uvicorn server:app --port 8001` |
| **"No venv" error** | Run: `python -m venv venv` in backend |
| **npm install fails** | Run: `npm cache clean --force` then `npm install` |
| **Cannot activate venv** | Use full path: `. C:\Users\abang\Desktop\Apartement-Website-main\backend\venv\Scripts\Activate.ps1` |
| **Frontend empty/white** | Check browser console (F12) for errors |
| **API calls fail** | Ensure backend is running on 8000 |

---

## 📋 Checklist Before Running

- [ ] MongoDB installed or Atlas configured
- [ ] MongoDB running: `Get-Service MongoDB` shows "Running"
- [ ] Both `.env` files exist (backend and frontend)
- [ ] `python server.py` doesn't error on start
- [ ] `npm start` opens browser to http://localhost:3000

---

## 🎉 You're Ready!

Pick Method 1 (npm start) and follow the steps above.

It should take **2 minutes** to have everything running! ⚡

---

## 📚 Additional Files

- `LOCAL_SETUP.md` - Detailed full setup guide
- `MONGODB_SETUP.md` - MongoDB installation guide
- `FRONTEND_SETUP.md` - Frontend configuration guide
- `RUNNING_APP.md` - How to run the complete app

