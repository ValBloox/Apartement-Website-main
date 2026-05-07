import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Phone, Mail, Trash2, MessageCircle } from "lucide-react";
import { buildWaUrl } from "@/lib/whatsapp";

const STATUSES = [
  { v: "new", label: "Baru", cls: "bg-gold text-ink" },
  { v: "contacted", label: "Sudah Dihubungi", cls: "bg-foreground text-background" },
  { v: "closed", label: "Closed", cls: "bg-foreground/15 text-foreground/70" },
];

function fmtDate(s) {
  try { return new Date(s).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }); }
  catch { return s; }
}

export default function AdminLeads() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  const load = async () => {
    const { data } = await api.get("/admin/leads");
    setLeads(data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const setStatus = async (id, status) => {
    const { data } = await api.patch(`/admin/leads/${id}`, { status });
    setLeads((p) => p.map((l) => (l.id === id ? data : l)));
  };

  const onDelete = async (id) => {
    if (!window.confirm("Hapus lead ini?")) return;
    await api.delete(`/admin/leads/${id}`);
    setLeads((p) => p.filter((l) => l.id !== id));
  };

  const filtered = filter === "all" ? leads : leads.filter((l) => l.status === filter);

  const counts = {
    all: leads.length,
    new: leads.filter((l) => l.status === "new").length,
    contacted: leads.filter((l) => l.status === "contacted").length,
    closed: leads.filter((l) => l.status === "closed").length,
  };

  if (loading) return <p className="text-foreground/50 small-caps">Memuat lead…</p>;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { v: "all", label: `Semua (${counts.all})` },
          { v: "new", label: `Baru (${counts.new})` },
          { v: "contacted", label: `Dihubungi (${counts.contacted})` },
          { v: "closed", label: `Closed (${counts.closed})` },
        ].map((f) => (
          <button
            key={f.v}
            data-testid={`leads-filter-${f.v}`}
            onClick={() => setFilter(f.v)}
            className={`small-caps px-4 py-2 border transition-colors ${
              filter === f.v ? "bg-foreground text-background border-foreground" : "border-foreground/30 hover:border-gold hover:text-gold"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="text-center py-20 text-foreground/50 small-caps">Belum ada lead masuk.</p>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map((l) => (
            <article key={l.id} data-testid={`lead-card-${l.id}`} className="bg-card border border-foreground/10 p-5 hover:border-gold/50 transition-colors">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h4 className="font-serif text-xl">{l.name}</h4>
                  <p className="text-xs text-foreground/50 mt-0.5">{fmtDate(l.created_at)}</p>
                </div>
                <StatusBadge status={l.status} />
              </div>

              {l.unit_name && (
                <p className="small-caps text-gold mb-3">{l.unit_name}</p>
              )}

              <ul className="space-y-1.5 text-sm">
                <li className="inline-flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-gold" /> <a href={`tel:${l.phone}`} className="hover:text-gold">{l.phone}</a></li>
                {l.email && <li className="inline-flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-gold" /> <a href={`mailto:${l.email}`} className="hover:text-gold">{l.email}</a></li>}
              </ul>

              {l.message && (
                <p className="mt-3 text-sm text-foreground/70 italic border-l-2 border-gold/40 pl-3">"{l.message}"</p>
              )}

              <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-foreground/10">
                <a
                  href={buildWaUrl(l.phone, `Halo ${l.name}, terima kasih sudah inquiry di PIK2 Residence${l.unit_name ? ` untuk ${l.unit_name}` : ""}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 small-caps bg-gold text-ink px-3 py-1.5 hover:bg-gold/85"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Chat
                </a>
                <select
                  data-testid={`lead-status-${l.id}`}
                  value={l.status}
                  onChange={(e) => setStatus(l.id, e.target.value)}
                  className="small-caps bg-card border border-foreground/20 px-2 py-1.5 text-xs"
                >
                  {STATUSES.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
                </select>
                <button onClick={() => onDelete(l.id)} className="ml-auto h-8 w-8 inline-flex items-center justify-center text-foreground/40 hover:text-red-500" aria-label="Hapus">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const s = STATUSES.find((x) => x.v === status) || STATUSES[0];
  return <span className={`small-caps px-2 py-1 text-xs ${s.cls}`}>{s.label}</span>;
}
