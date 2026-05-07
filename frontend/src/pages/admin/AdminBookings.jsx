import { useEffect, useState } from "react";
import api from "@/lib/api";
import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminBookings() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  const load = async () => {
    const { data } = await api.get("/units");
    setUnits(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const onToggle = async (slug, next) => {
    setBusy(slug);
    try {
      const { data } = await api.patch(`/admin/units/${slug}/toggle`, { is_booked: next });
      setUnits((p) => p.map((u) => (u.slug === slug ? data : u)));
    } finally {
      setBusy(null);
    }
  };

  if (loading) return <p className="text-foreground/50 small-caps">Memuat unit…</p>;

  return (
    <div className="border border-foreground/10">
      <div className="grid grid-cols-12 small-caps text-foreground/50 px-5 py-4 border-b border-foreground/10 bg-muted/30">
        <div className="col-span-5">Unit</div>
        <div className="col-span-2">Tipe</div>
        <div className="hidden md:block md:col-span-2">Harga</div>
        <div className="col-span-2 md:col-span-1">Status</div>
        <div className="col-span-3 md:col-span-2 text-right">Aksi</div>
      </div>
      {units.map((u) => (
        <div key={u.slug} data-testid={`bookings-row-${u.slug}`} className="grid grid-cols-12 items-center px-5 py-4 border-b border-foreground/10 last:border-0 hover:bg-muted/20">
          <div className="col-span-5 flex items-center gap-3">
            <img src={u.image} alt={u.name} className="h-12 w-12 object-cover" style={{ filter: "grayscale(1)" }} />
            <div className="min-w-0">
              <p className="font-medium truncate">{u.name}</p>
              <p className="text-xs text-foreground/50 truncate">{u.tower}</p>
            </div>
          </div>
          <div className="col-span-2 small-caps">{u.type}</div>
          <div className="hidden md:block md:col-span-2 text-gold">{u.price_label}</div>
          <div className="col-span-2 md:col-span-1">
            <span className={`small-caps px-2 py-1 ${u.is_booked ? "bg-ink text-white" : "bg-gold text-ink"}`}>
              {u.is_booked ? "Booked" : "Tersedia"}
            </span>
          </div>
          <div className="col-span-3 md:col-span-2 flex items-center justify-end gap-2">
            <Link to={`/unit/${u.slug}`} target="_blank" className="hidden md:inline-flex items-center gap-1 small-caps text-foreground/60 hover:text-gold">
              Lihat <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              data-testid={`bookings-toggle-${u.slug}`}
              disabled={busy === u.slug}
              onClick={() => onToggle(u.slug, !u.is_booked)}
              className={`small-caps px-3 py-2 ${u.is_booked ? "bg-gold text-ink hover:bg-gold/85" : "bg-foreground text-background hover:bg-ink"} disabled:opacity-50`}
            >
              {busy === u.slug ? "..." : u.is_booked ? "Set Tersedia" : "Set Booked"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
