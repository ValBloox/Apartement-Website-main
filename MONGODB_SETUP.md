# MongoDB Installation & Setup Guide

## Option 1: MongoDB Community (Local) - RECOMMENDED for Development

### Windows Installation

1. **Download MongoDB Community Edition:**
   - Go to: https://www.mongodb.com/try/download/community
   - Select:
     - **Version**: Latest (or 7.0.x)
     - **OS**: Windows
     - **Package**: MSI
   - Click Download

2. **Run Installer:**
   - Double-click the downloaded `.msi` file
   - Follow the installation wizard
   - Choose "Install MongoDB as a Service" (recommended)
   - MongoDB will start automatically

3. **Verify Installation:**
   ```powershell
   mongod --version
   ```

4. **Check Service Status:**
   ```powershell
   Get-Service MongoDB
   ```

5. **Start MongoDB (if not running):**
   ```powershell
   Start-Service MongoDB
   ```

---

## Option 2: MongoDB Atlas (Cloud) - NO LOCAL INSTALL NEEDED

If you don't want to install locally:

1. Go to: https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a free cluster
4. Get connection string (looks like): `mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/database`
5. Update `.env` file in backend folder:
   ```
   MONGO_URL=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/pik2_residence
   ```

---

## Testing MongoDB Connection

### If Using Local MongoDB:
```powershell
# In another PowerShell terminal
mongosh
```

Then try:
```javascript
show databases
use pik2_residence
db.collection.insertOne({test: "hello"})
```

### If Connection String Works:
```powershell
# Check if mongod is running
Get-Service MongoDB
```

Should show: `Running`

---

## Common Issues

**Issue:** MongoDB service not starting
**Solution:**
```powershell
Start-Service MongoDB
```

**Issue:** "mongod not recognized"
**Solution:**
- Add MongoDB to PATH: `C:\Program Files\MongoDB\Server\7.0\bin`
- Restart PowerShell

**Issue:** Port 27017 already in use
**Solution:** Start on different port:
```powershell
mongod --port 27018
```
Then update `.env`:
```
MONGO_URL=mongodb://localhost:27018
```

---

## Next Steps

After MongoDB is running:

1. Start Backend:
   ```powershell
   cd backend
   . venv/Scripts/Activate.ps1
   python server.py
   ```

2. Visit API Docs: http://localhost:8000/docs

3. Test with frontend (see FRONTEND_SETUP.md)
