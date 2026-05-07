# Step-by-Step Guide: Exactly What to Do

## Prerequisites (One-Time Setup)

✅ **Backend venv** - Created  
✅ **Frontend node_modules** - Installed  
✅ **All imports** - Verified working  
✅ **env files** - Configured  

---

## Step 1️⃣: Install MongoDB

### Windows
1. Download: https://www.mongodb.com/try/download/community
2. Run `.msi` installer
3. Choose: "Install MongoDB as a Service"
4. Done! (takes 5 minutes)

### Verify
```powershell
mongod --version
# Should print version like: 7.0.x
```

---

## Step 2️⃣: Start MongoDB Service

### PowerShell (Run as Admin)
```powershell
Start-Service MongoDB
Get-Service MongoDB
# Should show: Running
```

Or just check if it auto-started:
```powershell
Get-Service MongoDB | Select-Object Status
```

---

## Step 3️⃣: Open PowerShell Terminal 1 - BACKEND

Copy-paste these commands **one by one**:

```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\backend
```

```powershell
. venv\Scripts\Activate.ps1
```

```powershell
python server.py
```

### Expected Output
```
INFO:     Started server process [1234]
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Application startup complete
```

✅ **Leave this terminal open!**

---

## Step 4️⃣: Open PowerShell Terminal 2 - FRONTEND

In a **NEW PowerShell window**, copy-paste:

```powershell
cd C:\Users\abang\Desktop\Apartement-Website-main\frontend
```

```powershell
npm start
```

### Expected Output
```
Compiled successfully!

You can now view frontend in the browser.

  Local:        http://localhost:3000
```

🎉 **Browser should open automatically to http://localhost:3000**

✅ **Leave this terminal open!**

---

## Step 5️⃣: BOTH TERMINALS SHOULD NOW LOOK LIKE THIS

### Terminal 1 (Backend)
```
(venv) C:\Users\abang\Desktop\Apartement-Website-main\backend>
INFO:     Uvicorn running on http://0.0.0.0:8000
INFO:     Application startup complete
```

### Terminal 2 (Frontend)
```
C:\Users\abang\Desktop\Apartement-Website-main\frontend>
Compiled successfully!
You can now view frontend in the browser at http://localhost:3000
```

### Browser
```
http://localhost:3000 ← Apartment Website loads here
```

---

## 🔗 Now You Can Access

| What | Click | URL |
|------|-------|-----|
| Main App | Browser | http://localhost:3000 |
| API Docs | New Tab | http://localhost:8000/docs |
| Test API | Click endpoint | Try it out! |

---

## 🛑 To Stop Everything

In each PowerShell window:
```powershell
Ctrl + C
```

(Both backend and frontend will stop)

---

## 💻 When You Make Code Changes

### Frontend Changes
- Edit any file in `frontend/src/`
- Browser **automatically refreshes** (no need to restart!)

### Backend Changes  
- Edit `backend/server.py`
- Restart backend (Ctrl+C, then `python server.py` again)
- Frontend auto-updates

---

## ❓ TROUBLESHOOTING

### "Cannot find venv"
```powershell
cd backend
python -m venv venv
. venv\Scripts\Activate.ps1
pip install -r requirements.txt
python server.py
```

### "MongoDB connection error"
```powershell
# Check if service running
Get-Service MongoDB

# Start if not running  
Start-Service MongoDB

# Or use MongoDB Atlas instead (cloud)
```

### "npm start fails"
```powershell
cd frontend
npm cache clean --force
npm install
npm start
```

### "Port 3000 already in use"
```powershell
PORT=3001 npm start
# Opens at: http://localhost:3001
```

### "Port 8000 already in use"
```powershell
cd backend
. venv\Scripts\Activate.ps1
uvicorn server:app --port 8001
# API now at: http://localhost:8001
```

---

## 📋 QUICK COPY-PASTE COMMANDS

### Terminal 1 (Backend)
```
cd C:\Users\abang\Desktop\Apartement-Website-main\backend
. venv\Scripts\Activate.ps1
python server.py
```

### Terminal 2 (Frontend)
```
cd C:\Users\abang\Desktop\Apartement-Website-main\frontend
npm start
```

---

## ✨ That's it!

You now have:
- ✅ Frontend at http://localhost:3000
- ✅ Backend at http://localhost:8000
- ✅ API docs at http://localhost:8000/docs
- ✅ Hot reload on frontend changes
- ✅ Full development setup

**Happy coding!** 🚀

