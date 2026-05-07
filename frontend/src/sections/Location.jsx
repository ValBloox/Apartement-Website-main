import { Check, ExternalLink } from "lucide-react";

const LANDMARKS = [
  { name: "Sedayu City Mall", distance: "5 menit kaki" },
  { name: "Pantai Indah Kapuk Beach", distance: "3 menit berkendara" },
  { name: "CBD PIK2", distance: "1 km" },
  { name: "Sekolah Internasional", distance: "10 menit" },
  { name: "Bandara Soekarno-Hatta", distance: "20 menit" },
];

export default function Location() {
  return (
    <section id="lokasi" data-testid="location-section" className="bg-background py-24 md:py-32 border-t border-foreground/10">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 grid lg:grid-cols-2 gap-14 items-center">
        {/* Map */}
        <div className="relative bg-foreground/5 aspect-[4/3] overflow-hidden border border-foreground/10">
          <iframe
            title="PIK2 Map"
            src="https://www.google.com/maps?q=PIK2+Penjaringan+Jakarta+Utara&output=embed"
            className="w-full h-full map-mono"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>

        {/* Text */}
        <div>
          <p className="small-caps text-gold mb-3">Lokasi Kami</p>
          <h2 className="font-serif text-4xl md:text-5xl tracking-tight leading-[1.05]">
            PIK2, Penjaringan
            <br />
            <span className="italic">Jakarta Utara</span>
          </h2>
          <div className="mt-5 h-px w-24 bg-gold" />

          <ul className="mt-9 space-y-4">
            {LANDMARKS.map((l) => (
              <li key={l.name} className="flex items-start gap-3 group">
                <Check className="h-5 w-5 text-gold mt-0.5" strokeWidth={1.4} />
                <div className="flex-1 flex justify-between border-b border-foreground/10 pb-3">
                  <span className="text-foreground/85">{l.name}</span>
                  <span className="small-caps text-foreground/50">{l.distance}</span>
                </div>
              </li>
            ))}
          </ul>

          <a
            data-testid="location-google-maps"
            href="https://www.google.com/maps?q=PIK2+Penjaringan+Jakarta+Utara"
            target="_blank"
            rel="noreferrer"
            className="mt-10 inline-flex items-center gap-2 border border-foreground text-foreground small-caps px-6 py-3 hover:bg-foreground hover:text-background transition-colors"
          >
            Lihat di Google Maps <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
