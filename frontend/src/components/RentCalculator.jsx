import { useState } from "react";
import { Calculator } from "lucide-react";

const idr = (n) => "Rp " + Math.round(n).toLocaleString("id-ID");

export default function RentCalculator({ unit, compact = false }) {
  const [tenure, setTenure] = useState(3);

  const monthly = unit.price;
  const d6 = unit.discount_6m ?? 5;
  const d12 = unit.discount_12m ?? 10;

  const tiers = [
    { months: 3, label: "3 Bulan", discount: 0 },
    { months: 6, label: "6 Bulan", discount: d6 },
    { months: 12, label: "12 Bulan", discount: d12 },
  ];

  const active = tiers.find((t) => t.months === tenure);
  const subtotal = monthly * active.months;
  const discountAmount = (subtotal * active.discount) / 100;
  const total = subtotal - discountAmount;
  const monthlyEffective = total / active.months;

  return (
    <div data-testid="rent-calculator" className={`bg-card border border-foreground/15 ${compact ? "p-5" : "p-6"}`}>
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="h-4 w-4 text-gold" strokeWidth={1.5} />
        <p className="small-caps text-gold">Kalkulator Sewa</p>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-5">
        {tiers.map((t) => {
          const isActive = tenure === t.months;
          return (
            <button
              key={t.months}
              data-testid={`tenure-${t.months}m`}
              onClick={() => setTenure(t.months)}
              className={`relative small-caps py-2 border transition-all ${
                isActive
                  ? "bg-foreground text-background border-foreground"
                  : "border-foreground/20 hover:border-gold hover:text-gold"
              }`}
            >
              {t.label}
              {t.discount > 0 && (
                <span className={`absolute -top-2 -right-2 text-[10px] px-1.5 py-0.5 ${
                  isActive ? "bg-gold text-ink" : "bg-gold/90 text-ink"
                }`}>
                  -{t.discount}%
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="space-y-2 text-sm border-t border-foreground/10 pt-4">
        <Row label={`${active.months} × ${idr(monthly)}`} value={idr(subtotal)} />
        {active.discount > 0 && (
          <Row label={`Diskon ${active.discount}%`} value={`− ${idr(discountAmount)}`} accent />
        )}
        <div className="pt-3 border-t border-foreground/10 flex items-baseline justify-between">
          <span className="small-caps text-foreground/60">Total</span>
          <span className="font-serif text-2xl text-gold">{idr(total)}</span>
        </div>
        {active.months > 1 && (
          <p className="text-xs text-foreground/50 text-right">
            ≈ {idr(monthlyEffective)} / bulan
          </p>
        )}
      </div>
    </div>
  );
}

function Row({ label, value, accent }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-foreground/60">{label}</span>
      <span className={accent ? "text-gold" : "text-foreground/85"}>{value}</span>
    </div>
  );
}
