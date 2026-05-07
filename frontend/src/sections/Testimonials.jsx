import { Star } from "lucide-react";

const ITEMS = [
  {
    quote: "Pengalaman tinggal yang luar biasa — fasilitas top dan lokasi sangat strategis.",
    name: "Rina D.",
    unit: "Unit 2BR",
    rating: 5,
  },
  {
    quote: "Admin sangat responsif. Booking lewat WhatsApp ditangani profesional dan cepat.",
    name: "Andi S.",
    unit: "Pengusaha",
    rating: 5,
  },
  {
    quote: "Furnitur premium, view kota dari lantai 12 luar biasa indah. Worth every rupiah.",
    name: "Maya K.",
    unit: "Unit 1BR",
    rating: 5,
  },
  {
    quote: "Penthouse-nya benar-benar living art. Saya tidak menyesal pindah ke PIK2 Residence.",
    name: "Daniel L.",
    unit: "Penthouse",
    rating: 5,
  },
  {
    quote: "Akses ke mal dan restoran cepat sekali. Hunian terbaik di area PIK2 sejauh ini.",
    name: "Priscilla T.",
    unit: "Unit 2BR",
    rating: 5,
  },
];

function Card({ t }) {
  return (
    <div className="shrink-0 w-[320px] md:w-[380px] bg-graphite text-white border-t-2 border-gold p-7 mr-6">
      <div className="flex gap-1 mb-4">
        {Array.from({ length: t.rating }).map((_, i) => (
          <Star key={i} className="h-4 w-4 fill-gold text-gold" />
        ))}
      </div>
      <p className="font-serif italic text-lg leading-relaxed text-white/90">
        “{t.quote}”
      </p>
      <p className="small-caps text-gold mt-6">
        {t.name} · <span className="text-white/60">{t.unit}</span>
      </p>
    </div>
  );
}

export default function Testimonials() {
  const loop = [...ITEMS, ...ITEMS];
  return (
    <section data-testid="testimonials-section" className="bg-ink py-24 md:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="small-caps text-gold mb-3">Testimoni</p>
          <h2 className="font-serif text-4xl md:text-5xl tracking-tight text-white">
            Apa Kata <span className="italic">Penyewa Kami</span>
          </h2>
        </div>
      </div>
      <div className="relative">
        <div className="marquee-track flex">
          {loop.map((t, i) => (
            <Card key={i} t={t} />
          ))}
        </div>
        {/* Edge fade */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink to-transparent" />
      </div>
    </section>
  );
}
