import { Sofa, MapPin, MessageSquareText } from "lucide-react";

const ITEMS = [
  {
    Icon: Sofa,
    title: "Fully Furnished",
    desc: "Semua unit dilengkapi furnitur premium siap huni — Anda cukup membawa koper.",
  },
  {
    Icon: MapPin,
    title: "Lokasi PIK2",
    desc: "Akses mudah ke mal, restoran, sekolah, dan pusat bisnis PIK2 dalam hitungan menit.",
  },
  {
    Icon: MessageSquareText,
    title: "Booking Mudah",
    desc: "Cukup chat WhatsApp — admin kami siap membantu dalam hitungan menit.",
  },
];

export default function USP() {
  return (
    <section id="fasilitas" data-testid="usp-section" className="bg-background py-24 md:py-32 border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="small-caps text-gold mb-3">Mengapa PIK2 Residence</p>
          <h2 className="font-serif text-4xl md:text-5xl tracking-tight">
            Pengalaman Hunian <span className="italic">Tanpa Kompromi</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-3 relative">
          {ITEMS.map(({ Icon, title, desc }, i) => (
            <div
              key={title}
              className={`flex flex-col items-center text-center px-8 py-10 relative ${
                i !== ITEMS.length - 1 ? "md:border-r md:border-gold/30" : ""
              }`}
            >
              <div className="h-14 w-14 inline-flex items-center justify-center border border-gold/40 mb-7">
                <Icon className="h-7 w-7 text-gold" strokeWidth={1.2} />
              </div>
              <h3 className="font-serif text-2xl mb-3">{title}</h3>
              <p className="text-foreground/60 max-w-xs leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
