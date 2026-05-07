# Frontend Setup: Live Server vs npm start

## ⚡ OPTION 1: npm start (RECOMMENDED for Development)

This is the standard way to develop React apps with hot reload.

### Setup:
```powershell
cd frontend
npm install
npm start
```

### What happens:
- Opens browser at: http://localhost:3000
- **Hot reload**: Changes automatically refresh in browser
- **Source maps**: Easier debugging
- **Development mode**: Best for development

### Pros:
✅ Automatic reload on changes  
✅ Better debugging  
✅ Environment variables support  
✅ Development-optimized  

---

## 🎯 OPTION 2: Live Server Extension (For Static Files)

Live Server is best for static HTML files. For React apps, you need to **build first**.

### Steps:

#### 1. Build React App:
```powershell
cd frontend
npm install
npm run build
```

This creates a `build/` folder with production-ready files.

#### 2. Open in VS Code:
- Go to: `frontend/build/index.html`
- Right-click → "Open with Live Server"

### Pros:
✅ No terminal needed  
✅ Light weight  
✅ Good for quick static testing  

### Cons:
❌ No hot reload (need to rebuild)  
❌ No source maps  
❌ Slower iteration during development  

---

## 🔗 Configuration for Live Server

If using Live Server, edit `.env.local`:

```
REACT_APP_BACKEND_URL=http://localhost:8000
```

This tells React where to find the backend API.

---

## ✅ RECOMMENDED WORKFLOW

For development, use **npm start**:

```powershell
# Terminal 1: Backend
cd backend
. venv/Scripts/Activate.ps1
python server.py

# Terminal 2: Frontend  
cd frontend
npm start
```

Then access:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## If You Insist on Live Server for Development

1. **Install Live Server extension** (if not already)
   - Open Extensions (Ctrl+Shift+X)
   - Search "Live Server"
   - Install by Ritwick Dey

2. **Install react-scripts globally** (for development):
   ```powershell
   npm install -g react-scripts
   ```

3. **Or use Watch Mode** (rebuilds on changes):
   ```powershell
   cd frontend
   npm run build -- --watch
   ```

4. **Then open build/index.html with Live Server**

---

## Port Information

| Service | Port | URL |
|---------|------|-----|
| Frontend (npm start) | 3000 | http://localhost:3000 |
| Frontend (Live Server) | 5500 | http://localhost:5500 |
| Backend | 8000 | http://localhost:8000 |
| MongoDB | 27017 | localhost:27017 |

---

## Summary

| Task | Command |
|------|---------|
| **Quick Development** | `npm start` (in frontend/) |
| **Build for Production** | `npm run build` |
| **Use Live Server** | Build first, then right-click build/index.html |
| **Start Backend** | `python server.py` (in backend/) |
| **Test API** | http://localhost:8000/docs |

**My Recommendation**: Use `npm start` for development - it's much faster and better! 🚀
