import { buildWaUrl } from "@/lib/whatsapp";

export default function CTABanner({ whatsapp }) {
  return (
    <section
      data-testid="cta-banner"
      className="relative py-28 md:py-40 overflow-hidden"
    >
      <img
        src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=2000&q=85&auto=format"
        alt="Luxury PIK2 living"
        className="absolute inset-0 w-full h-full object-cover"
        style={{ filter: "grayscale(0.4) brightness(0.55)" }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/50 via-ink/40 to-ink/80" />

      <div className="relative max-w-[1100px] mx-auto px-6 md:px-10 text-center">
        <p className="small-caps text-gold mb-5">Konsultasi Gratis</p>
        <h2 className="font-serif text-4xl md:text-6xl text-white tracking-tight leading-[1.05]">
          Temukan Hunian Impian Anda
          <br />
          di <span className="italic text-gold">PIK2</span>
        </h2>
        <p className="text-white/70 max-w-xl mx-auto mt-6 leading-relaxed">
          Tim kami siap membantu memilih unit yang paling cocok untuk Anda.
          Respons dalam 5 menit, 09.00 — 21.00 WIB.
        </p>
        <a
          data-testid="cta-banner-wa"
          href={buildWaUrl(whatsapp, "Halo, saya ingin konsultasi gratis tentang unit PIK2 Residence.")}
          target="_blank"
          rel="noreferrer"
          className="mt-10 inline-flex items-center gap-3 bg-gold text-ink px-8 py-4 small-caps hover:bg-white transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.4-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4H8.7c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2 0 1.3.9 2.5 1 2.7.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5 0 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.3-.6-.4M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20"/></svg>
          Konsultasi Gratis via WhatsApp
        </a>
      </div>
    </section>
  );
}
