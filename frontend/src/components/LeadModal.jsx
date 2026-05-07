import { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import api from "@/lib/api";

export default function LeadModal({ open, onClose, unit, onSuccess }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (open) {
      setForm({ name: "", phone: "", email: "", message: "" });
      setErr("");
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  const onChange = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    if (form.name.trim().length < 2) return setErr("Nama minimal 2 huruf");
    if (form.phone.replace(/[^0-9]/g, "").length < 8) return setErr("Nomor HP tidak valid");
    setSubmitting(true);
    try {
      await api.post("/leads", {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim() || null,
        message: form.message.trim() || (unit ? `Tertarik dengan ${unit.name}` : "Inquiry umum"),
        unit_slug: unit?.slug || null,
        unit_name: unit?.name || null,
      });
      onSuccess?.(form);
    } catch (e2) {
      setErr("Gagal mengirim — coba lagi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      data-testid="lead-modal"
      className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md bg-card border border-foreground/15 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          data-testid="lead-modal-close"
          onClick={onClose}
          className="absolute top-3 right-3 h-9 w-9 inline-flex items-center justify-center text-foreground/60 hover:text-gold"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="p-7">
          <p className="small-caps text-gold mb-2">Sebelum lanjut ke WhatsApp</p>
          <h3 className="font-serif text-3xl leading-tight">
            Lengkapi Data <span className="italic">Anda</span>
          </h3>
          <p className="text-sm text-foreground/60 mt-2">
            Admin kami akan menghubungi Anda dalam &lt; 5 menit.
            {unit && <> Untuk unit <span className="text-foreground">{unit.name}</span>.</>}
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label className="small-caps text-foreground/60 mb-1.5 block">Nama Lengkap *</label>
              <input
                data-testid="lead-name"
                value={form.name}
                onChange={onChange("name")}
                required
                placeholder="Nama Anda"
                className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none transition-colors"
              />
            </div>
            <div>
              <label className="small-caps text-foreground/60 mb-1.5 block">Nomor HP / WhatsApp *</label>
              <input
                data-testid="lead-phone"
                value={form.phone}
                onChange={onChange("phone")}
                required
                inputMode="tel"
                placeholder="0812xxxxxxxx"
                className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none transition-colors"
              />
            </div>
            <div>
              <label className="small-caps text-foreground/60 mb-1.5 block">Email (opsional)</label>
              <input
                data-testid="lead-email"
                type="email"
                value={form.email}
                onChange={onChange("email")}
                placeholder="email@anda.com"
                className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none transition-colors"
              />
            </div>
            <div>
              <label className="small-caps text-foreground/60 mb-1.5 block">Pesan (opsional)</label>
              <textarea
                data-testid="lead-message"
                value={form.message}
                onChange={onChange("message")}
                rows={2}
                placeholder="Kapan Anda ingin survey?"
                className="w-full bg-transparent border border-foreground/20 px-3.5 py-2.5 focus:border-gold outline-none transition-colors resize-none"
              />
            </div>

            {err && <p data-testid="lead-error" className="text-sm text-red-500">{err}</p>}

            <button
              data-testid="lead-submit"
              type="submit"
              disabled={submitting}
              className="w-full small-caps bg-foreground text-background py-3.5 hover:bg-gold hover:text-ink transition-colors disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {submitting ? <><Loader2 className="h-4 w-4 animate-spin" /> Mengirim...</> : "Lanjut ke WhatsApp"}
            </button>
            <p className="text-xs text-foreground/45 text-center">
              Data Anda hanya digunakan untuk follow-up oleh admin PIK2 Residence.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
