import { ArrowRight, MessageCircle } from "lucide-react";
import { buildWaUrl } from "@/lib/whatsapp";

export default function Hero({ whatsapp }) {
  return (
    <section
      data-testid="hero-section"
      className="relative min-h-[100vh] pt-[72px] flex"
    >
      <div className="grid md:grid-cols-2 w-full">
        {/* LEFT — text */}
        <div className="relative z-10 flex flex-col justify-center px-6 md:px-14 lg:px-20 py-20 md:py-0 bg-background">
          <span
            className="small-caps text-gold mb-6 animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            10 Unit Eksklusif · PIK2 Jakarta
          </span>

          <h1
            className="font-serif font-light leading-[0.95] tracking-tight text-5xl sm:text-6xl lg:text-7xl xl:text-[5.5rem] animate-fade-up"
            style={{ animationDelay: "0.2s" }}
          >
            Hunian Premium
            <br />
            di Jantung <span className="text-gold italic">PIK2</span>
          </h1>

          <p
            className="mt-7 text-foreground/60 max-w-md leading-relaxed animate-fade-up"
            style={{ animationDelay: "0.4s" }}
          >
            10 Unit Eksklusif · Siap Huni · Lokasi Strategis. Living redefined
            for those who appreciate the finer details of luxury.
          </p>

          <div
            className="flex flex-col sm:flex-row gap-3 mt-10 animate-fade-up"
            style={{ animationDelay: "0.55s" }}
          >
            <a
              data-testid="hero-cta-units"
              href="#units"
              className="inline-flex items-center justify-center gap-2 bg-foreground text-background px-7 py-4 small-caps hover:bg-gold hover:text-ink transition-colors"
            >
              Lihat Semua Unit <ArrowRight className="h-4 w-4" />
            </a>
            <a
              data-testid="hero-cta-contact"
              href={buildWaUrl(whatsapp, "Halo, saya ingin konsultasi tentang unit di PIK2 Residence.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-foreground text-foreground px-7 py-4 small-caps hover:bg-foreground hover:text-background transition-colors"
            >
              <MessageCircle className="h-4 w-4" /> Hubungi Kami
            </a>
          </div>

          {/* corner ornament */}
          <div className="hidden md:block absolute bottom-10 left-10 small-caps text-foreground/40">
            <span className="text-gold">·</span> Est. 2024
          </div>
        </div>

        {/* RIGHT — photo, diagonal clipped */}
        <div className="relative h-[60vh] md:h-auto bg-ink">
          <div className="absolute inset-0 clip-diagonal overflow-hidden">
            <img
              src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1800&q=85&auto=format"
              alt="Luxury apartment interior"
              className="w-full h-full object-cover"
              style={{ filter: "grayscale(1) contrast(1.05) brightness(0.95)" }}
            />
            {/* Gold accent line */}
            <div className="absolute top-0 right-10 h-full w-px bg-gold/30" />
            <div className="absolute bottom-10 right-10 small-caps text-white/80">
              <span className="text-gold">N°1</span> · Tower Atlantis
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
