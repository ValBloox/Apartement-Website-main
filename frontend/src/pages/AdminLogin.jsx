import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

function formatErr(d) {
  if (!d) return "Login gagal";
  if (typeof d === "string") return d;
  if (Array.isArray(d)) return d.map((e) => e.msg || JSON.stringify(e)).join(" ");
  return d.msg || String(d);
}

export default function AdminLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/admin");
    } catch (e2) {
      setErr(formatErr(e2.response?.data?.detail) || e2.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="admin-login-page" className="min-h-screen bg-background flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <div className="h-14 w-14 mx-auto inline-flex items-center justify-center border border-gold mb-5">
            <Lock className="h-6 w-6 text-gold" strokeWidth={1.4} />
          </div>
          <p className="small-caps text-gold">Admin Access</p>
          <h1 className="font-serif text-4xl mt-2">PIK<span className="text-gold">2</span> Residence</h1>
        </div>
        <form onSubmit={onSubmit} className="bg-card border border-foreground/10 p-8 space-y-5">
          <div>
            <label className="small-caps text-foreground/60 mb-2 block">Email</label>
            <input
              data-testid="admin-email-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-transparent border border-foreground/20 px-4 py-3 focus:border-gold outline-none transition-colors"
              placeholder="admin@pik2residence.com"
            />
          </div>
          <div>
            <label className="small-caps text-foreground/60 mb-2 block">Password</label>
            <input
              data-testid="admin-password-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-transparent border border-foreground/20 px-4 py-3 focus:border-gold outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>
          {err && <p data-testid="admin-login-error" className="text-red-500 text-sm">{err}</p>}
          <button
            data-testid="admin-login-submit"
            type="submit"
            disabled={loading}
            className="w-full small-caps bg-foreground text-background py-3.5 hover:bg-gold hover:text-ink transition-colors disabled:opacity-60"
          >
            {loading ? "Masuk..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
