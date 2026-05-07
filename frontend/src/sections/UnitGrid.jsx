import { useMemo, useState } from "react";
import UnitCard from "@/components/UnitCard";

const FILTERS = ["Semua", "Studio", "1BR", "2BR", "3BR", "Penthouse"];

export default function UnitGrid({ units, whatsapp }) {
  const [active, setActive] = useState("Semua");

  const filtered = useMemo(() => {
    if (active === "Semua") return units;
    return units.filter((u) => u.type === active);
  }, [active, units]);

  return (
    <section id="units" data-testid="unit-grid-section" className="bg-background py-24 md:py-32">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <p className="small-caps text-gold mb-3">Koleksi Eksklusif</p>
            <h2 className="font-serif text-5xl md:text-6xl tracking-tight">
              Unit <span className="italic">Tersedia</span>
            </h2>
            <div className="mt-5 h-px w-32 bg-gold" />
          </div>
          <p className="text-foreground/60 max-w-sm leading-relaxed">
            Setiap unit didesain dengan ketelitian — dari kualitas material hingga
            finishing furnitur. Pilih yang paling cocok untuk gaya hidup Anda.
          </p>
        </div>

        {/* Filter pills */}
        <div className="flex flex-wrap gap-2 md:gap-3 mb-12 overflow-x-auto no-scrollbar">
          {FILTERS.map((f) => {
            const isActive = active === f;
            return (
              <button
                key={f}
                data-testid={`filter-${f.toLowerCase()}`}
                onClick={() => setActive(f)}
                className={`small-caps px-5 py-2.5 border transition-colors ${
                  isActive
                    ? "bg-foreground text-background border-foreground"
                    : "bg-transparent text-foreground border-foreground/30 hover:border-gold hover:text-gold"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>

        {/* Grid */}
        <div data-testid="unit-grid" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filtered.map((u) => (
            <UnitCard key={u.id} unit={u} />
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center py-20 text-foreground/50">
            Tidak ada unit untuk kategori ini.
          </p>
        )}
      </div>
    </section>
  );
}
