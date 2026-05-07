import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Plus, Trash2, Pencil, X } from "lucide-react";

const empty = {
  name: "", tower: "", type: "Studio",
  bedrooms: 1, bathrooms: 1, sqm: 30, floor: 1,
  price: 5000000, price_label: "Rp 5.000.000",
  description: "", short_desc: "",
  image: "", gallery: "", captions: "", amenities: "", features: "",
  floor_plan: "", is_booked: false,
  discount_6m: 5, discount_12m: 10,
  address: "PIK2, Penjaringan, Jakarta Utara", map_url: "",
};

const TYPES = ["Studio", "1BR", "2BR", "3BR", "Penthouse"];

const idr = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export default function AdminUnits() {
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null | "new" | slug
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const load = async () => {
    const { data } = await api.get("/units");
    setUnits(data);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const open = (unit) => {
    setErr("");
    if (unit) {
      setEditing(unit.slug);
      setForm({
        ...empty,
        ...unit,
        gallery: (unit.gallery || []).join("\n"),
        captions: (unit.captions || []).join("\n"),
        amenities: (unit.amenities || []).join(", "),
        features: (unit.features || []).join(", "),
      });
    } else {
      setEditing("new");
      setForm(empty);
    }
  };

  const close = () => { setEditing(null); setErr(""); };

  const change = (k) => (e) => {
    const v = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [k]: v }));
  };

  const onPriceChange = (e) => {
    const v = e.target.value.replace(/[^0-9]/g, "");
    setForm((f) => ({ ...f, price: Number(v || 0), price_label: idr(v || 0) }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setSaving(true);
    const payload = {
      ...form,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      sqm: Number(form.sqm),
      floor: Number(form.floor),
      price: Number(form.price),
      discount_6m: Number(form.discount_6m),
      discount_12m: Number(form.discount_12m),
      gallery: (form.gallery || "").split("\n").map((s) => s.trim()).filter(Boolean),
      captions: (form.captions || "").split("\n").map((s) => s.trim()).filter(Boolean),
      amenities: (form.amenities || "").split(",").map((s) => s.trim()).filter(Boolean),
      features: (form.features || "").split(",").map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editing === "new") {
        await api.post("/admin/units", payload);
      } else {
        await api.put(`/admin/units/${editing}`, payload);
      }
      await load();
      close();
    } catch (e2) {
      setErr(e2.response?.data?.detail || "Gagal menyimpan unit");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (slug) => {
    if (!window.confirm("Hapus unit ini? Tidak bisa dibatalkan.")) return;
    try {
      await api.delete(`/admin/units/${slug}`);
      await load();
    } catch {
      alert("Gagal menghapus unit");
    }
  };

  if (loading) return <p className="text-foreground/50 small-caps">Memuat unit…</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <p className="text-foreground/60">Total {units.length} unit</p>
        <button
          data-testid="admin-add-unit"
          onClick={() => open(null)}
          className="inline-flex items-center gap-2 small-caps bg-foreground text-background px-4 py-2.5 hover:bg-gold hover:text-ink transition-colors"
        >
          <Plus className="h-4 w-4" /> Tambah Unit
        </button>
      </div>

      <div className="border border-foreground/10">
        <div className="grid grid-cols-12 small-caps text-foreground/50 px-5 py-4 border-b border-foreground/10 bg-muted/30">
          <div className="col-span-6">Unit</div>
          <div className="col-span-2">Tipe</div>
          <div className="col-span-2">Harga</div>
          <div className="col-span-2 text-right">Aksi</div>
        </div>
        {units.map((u) => (
          <div key={u.slug} data-testid={`units-row-${u.slug}`} className="grid grid-cols-12 items-center px-5 py-4 border-b border-foreground/10 last:border-0 hover:bg-muted/20">
            <div className="col-span-6 flex items-center gap-3">
              <img src={u.image} alt="" className="h-12 w-12 object-cover" style={{ filter: "grayscale(1)" }} />
              <div className="min-w-0">
                <p className="font-medium truncate">{u.name}</p>
                <p className="text-xs text-foreground/50 truncate">{u.tower}</p>
              </div>
            </div>
            <div className="col-span-2 small-caps">{u.type}</div>
            <div className="col-span-2 text-gold">{u.price_label}</div>
            <div className="col-span-2 flex items-center justify-end gap-2">
              <button data-testid={`units-edit-${u.slug}`} onClick={() => open(u)} className="h-8 w-8 inline-flex items-center justify-center border border-foreground/20 hover:border-gold hover:text-gold">
                <Pencil className="h-4 w-4" />
              </button>
              <button data-testid={`units-delete-${u.slug}`} onClick={() => onDelete(u.slug)} className="h-8 w-8 inline-flex items-center justify-center border border-foreground/20 hover:border-red-500 hover:text-red-500">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-[110] flex items-start md:items-center justify-center px-4 py-8 overflow-y-auto" onClick={close}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
          <div className="relative w-full max-w-3xl bg-card border border-foreground/15 my-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-foreground/10">
              <h3 className="font-serif text-2xl">{editing === "new" ? "Tambah Unit" : "Edit Unit"}</h3>
              <button onClick={close} className="h-8 w-8 inline-flex items-center justify-center text-foreground/60 hover:text-gold"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={submit} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[75vh] overflow-y-auto">
              <Field label="Nama Unit *" v={form.name} on={change("name")} required placeholder="Atlantis Studio — Unit 5A" />
              <Field label="Tower" v={form.tower} on={change("tower")} placeholder="Tower Atlantis" />
              <SelectField label="Tipe *" v={form.type} on={change("type")} options={TYPES} />
              <Field label="Lantai" v={form.floor} on={change("floor")} type="number" />
              <Field label="Bedrooms" v={form.bedrooms} on={change("bedrooms")} type="number" />
              <Field label="Bathrooms" v={form.bathrooms} on={change("bathrooms")} type="number" />
              <Field label="Luas (m²)" v={form.sqm} on={change("sqm")} type="number" />
              <div>
                <label className="small-caps text-foreground/60 mb-1.5 block">Harga / bulan *</label>
                <input value={form.price_label} onChange={onPriceChange} className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none" placeholder="Rp 5.000.000" />
              </div>
              <Field label="Diskon 6 bulan (%)" v={form.discount_6m} on={change("discount_6m")} type="number" />
              <Field label="Diskon 12 bulan (%)" v={form.discount_12m} on={change("discount_12m")} type="number" />
              <Field label="Foto Utama (URL) *" v={form.image} on={change("image")} required placeholder="https://images.unsplash.com/..." className="md:col-span-2" />
              <div className="md:col-span-2">
                <label className="small-caps text-foreground/60 mb-1.5 block">Gallery (1 URL per baris)</label>
                <textarea value={form.gallery} onChange={change("gallery")} rows={3} className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none" placeholder="https://...\nhttps://..." />
              </div>
              <div className="md:col-span-2">
                <label className="small-caps text-foreground/60 mb-1.5 block">Caption per Foto (1 per baris, urutan sama dengan Gallery)</label>
                <textarea value={form.captions} onChange={change("captions")} rows={3} className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none" placeholder={"Living Room\nKamar Tidur Utama\nKamar Mandi"} />
              </div>
              <Field label="Alamat" v={form.address} on={change("address")} placeholder="PIK2, Penjaringan, Jakarta Utara" className="md:col-span-2" />
              <Field label="Google Maps URL (opsional)" v={form.map_url} on={change("map_url")} placeholder="https://maps.app.goo.gl/..." className="md:col-span-2" />
              <Field label="Tagline Singkat" v={form.short_desc} on={change("short_desc")} placeholder="City view · Fully furnished · Free parking" className="md:col-span-2" />
              <div className="md:col-span-2">
                <label className="small-caps text-foreground/60 mb-1.5 block">Deskripsi</label>
                <textarea value={form.description} onChange={change("description")} rows={3} className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none" />
              </div>
              <Field label="Highlights (pisah koma)" v={form.features} on={change("features")} placeholder="High Floor, City View, Fully Furnished" className="md:col-span-2" />
              <Field label="Amenities (pisah koma)" v={form.amenities} on={change("amenities")} placeholder="Smart Lock, Pool, Gym" className="md:col-span-2" />
              <Field label="Floor Plan (URL)" v={form.floor_plan} on={change("floor_plan")} className="md:col-span-2" />
              <label className="md:col-span-2 inline-flex items-center gap-3 small-caps text-foreground/70 mt-1">
                <input type="checkbox" checked={form.is_booked} onChange={change("is_booked")} className="h-4 w-4 accent-[#C9A84C]" />
                Tandai sebagai SUDAH DI BOOK
              </label>
              {err && <p className="md:col-span-2 text-sm text-red-500">{String(err)}</p>}
              <div className="md:col-span-2 flex items-center justify-end gap-3 pt-2">
                <button type="button" onClick={close} className="small-caps px-5 py-2.5 border border-foreground/20 hover:border-foreground">Batal</button>
                <button data-testid="admin-unit-save" type="submit" disabled={saving} className="small-caps bg-foreground text-background px-5 py-2.5 hover:bg-gold hover:text-ink disabled:opacity-60">
                  {saving ? "Menyimpan..." : editing === "new" ? "Buat Unit" : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, v, on, type = "text", required, placeholder, className = "" }) {
  return (
    <div className={className}>
      <label className="small-caps text-foreground/60 mb-1.5 block">{label}</label>
      <input
        type={type}
        value={v}
        onChange={on}
        required={required}
        placeholder={placeholder}
        className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none"
      />
    </div>
  );
}

function SelectField({ label, v, on, options }) {
  return (
    <div>
      <label className="small-caps text-foreground/60 mb-1.5 block">{label}</label>
      <select value={v} onChange={on} className="w-full bg-card border border-foreground/20 px-3 py-2.5 focus:border-gold outline-none">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
