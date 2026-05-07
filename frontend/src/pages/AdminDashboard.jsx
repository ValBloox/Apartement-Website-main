import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import ThemeToggle from "@/components/ThemeToggle";
import AdminBookings from "./admin/AdminBookings";
import AdminUnits from "./admin/AdminUnits";
import AdminLeads from "./admin/AdminLeads";

const TABS = [
  { v: "bookings", label: "Status Booking" },
  { v: "units", label: "Kelola Unit" },
  { v: "leads", label: "Lead Inbox" },
];

export default function AdminDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState(() => localStorage.getItem("pik2-admin-tab") || "bookings");

  useEffect(() => {
    if (!authLoading && !user) navigate("/admin/login");
  }, [authLoading, user, navigate]);

  useEffect(() => { localStorage.setItem("pik2-admin-tab", tab); }, [tab]);

  if (authLoading || !user) {
    return <div className="min-h-screen flex items-center justify-center text-foreground/50 small-caps">Memuat…</div>;
  }

  return (
    <div data-testid="admin-dashboard" className="min-h-screen bg-background">
      <header className="border-b border-foreground/10">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 h-[68px] flex items-center justify-between">
          <Link to="/" className="font-serif text-xl">PIK<span className="text-gold">2</span> · Admin</Link>
          <div className="flex items-center gap-3">
            <span className="small-caps text-foreground/60 hidden md:inline">{user.email}</span>
            <ThemeToggle />
            <button
              data-testid="admin-logout-btn"
              onClick={async () => { await logout(); navigate("/admin/login"); }}
              className="small-caps inline-flex items-center gap-2 border border-foreground/20 px-4 py-2 hover:border-gold hover:text-gold"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-6 md:px-10 py-12">
        <div className="mb-8">
          <p className="small-caps text-gold mb-2">Admin Console</p>
          <h1 className="font-serif text-4xl md:text-5xl">PIK<span className="italic"> 2 Residence</span></h1>
        </div>

        <div className="border-b border-foreground/15 mb-8">
          <div className="flex gap-1 -mb-px overflow-x-auto no-scrollbar">
            {TABS.map((t) => (
              <button
                key={t.v}
                data-testid={`admin-tab-${t.v}`}
                onClick={() => setTab(t.v)}
                className={`small-caps px-5 py-3 border-b-2 transition-colors whitespace-nowrap ${
                  tab === t.v ? "border-gold text-foreground" : "border-transparent text-foreground/55 hover:text-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {tab === "bookings" && <AdminBookings />}
        {tab === "units" && <AdminUnits />}
        {tab === "leads" && <AdminLeads />}
      </main>
    </div>
  );
}
