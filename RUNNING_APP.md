# ⚡ Complete Quick Start - Local Setup with MongoDB

## 🎯 5-Minute Setup

### Step 1: Install MongoDB (Local)

**Option A: MongoDB Community (Local)**
1. Download: https://www.mongodb.com/try/download/community
2. Run installer (choose "Install as Service")
3. Verify: `mongod --version`

**Option B: MongoDB Atlas (Cloud - No Install)**
1. Create account: https://www.mongodb.com/cloud/atlas
2. Create free cluster
3. Copy connection string
4. Update `backend/.env`: MONGO_URL=mongodb+srv://...

### Step 2: Backend - Already Done ✅
Dependencies installed in: `backend/venv/`

### Step 3: Frontend Dependencies
```powershell
cd frontend
npm install
```

---

## 🚀 Running Everything (Choose One)

### Way 1: npm start (RECOMMENDED) ⭐

**Terminal 1 - Backend:**
```powershell
cd backend
. venv/Scripts/Activate.ps1
python server.py
```

**Terminal 2 - Frontend:**
```powershell
cd frontend
npm start
```

Access: http://localhost:3000

---

### Way 2: Live Server + Build

**Step 1: Build Frontend**
```powershell
cd frontend
npm run build
```

**Step 2: Open with Live Server**
- Right-click `frontend/build/index.html`
- Select "Open with Live Server"

**Terminal: Backend** (still needed)
```powershell
cd backend
. venv/Scripts/Activate.ps1
python server.py
```

Access: http://localhost:5500

---

## ✅ Checklist Before Running

- [ ] MongoDB running (local or Atlas configured)
- [ ] Python dependencies installed
- [ ] Node dependencies installed (`npm install` in frontend)
- [ ] `.env` files configured in backend and frontend
- [ ] Backend server port 8000 available
- [ ] Frontend port 3000 or 5500 available

---

## 🔗 Access Points

After everything is running:

| What | URL | Purpose |
|------|-----|---------|
| Frontend | http://localhost:3000 | Main app |
| Backend API | http://localhost:8000 | API server |
| API Documentation | http://localhost:8000/docs | Test API endpoints |
| MongoDB | localhost:27017 | Database (local only) |

---

## ⚡ Quick Commands Reference

```powershell
# Backend Activation (run in backend folder)
. venv/Scripts/Activate.ps1

# Frontend Install (run in frontend folder)
npm install

# Start Backend
python server.py

# Start Frontend (dev mode)
npm start

# Build Frontend (for production/Live Server)
npm run build

# Check MongoDB
Get-Service MongoDB
Start-Service MongoDB  # If not running
```

---

## 🆘 If Something Doesn't Work

1. **Backend won't start:**
   - Check MongoDB is running: `Get-Service MongoDB`
   - Check `.env` file exists in backend/
   - Check port 8000 is free

2. **Frontend won't connect to backend:**
   - Check backend is running on 8000
   - Check `REACT_APP_BACKEND_URL` in `frontend/.env.local`
   - Open browser console (F12) for errors

3. **MongoDB not running:**
   - Install: https://www.mongodb.com/try/download/community
   - Or use MongoDB Atlas cloud

4. **npm install fails:**
   ```powershell
   npm cache clean --force
   npm install
   ```

---

## 📚 Detailed Guides

- **MongoDB Setup**: See [MONGODB_SETUP.md](./MONGODB_SETUP.md)
- **Frontend Setup**: See [FRONTEND_SETUP.md](./FRONTEND_SETUP.md)
- **Full Documentation**: See [LOCAL_SETUP.md](./LOCAL_SETUP.md)

---

## Next Steps

1. Choose your setup method (npm start or Live Server)
2. Install MongoDB (local or use Atlas)
3. Run backend in Terminal 1
4. Run frontend in Terminal 2
5. Open http://localhost:3000 (npm) or http://localhost:5500 (Live Server)
6. Done! 🎉

