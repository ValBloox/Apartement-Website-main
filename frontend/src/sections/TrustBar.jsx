export default function TrustBar() {
  const stats = [
    { value: "10", label: "Unit Eksklusif" },
    { value: "PIK2", label: "Jakarta Utara" },
    { value: "< 5", label: "Respons Menit" },
  ];
  return (
    <section
      data-testid="trust-bar"
      className="bg-ink text-white"
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-12 md:py-16 grid grid-cols-3 gap-4">
        {stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col items-center text-center px-2 ${
              i !== stats.length - 1 ? "border-r border-gold/40" : ""
            }`}
          >
            <p className="font-serif text-5xl md:text-6xl text-gold leading-none">
              {s.value}
            </p>
            <p className="small-caps text-white/70 mt-3">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
