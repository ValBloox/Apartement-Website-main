import axios from "axios";

// In production (Vercel), prefer same-origin API (/api).
// In local dev, set REACT_APP_BACKEND_URL=http://localhost:8000 in `frontend/.env.local`.
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || "";
export const API_BASE = `${BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
});

export default api;
