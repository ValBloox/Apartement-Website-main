import { buildWaUrl } from "@/lib/whatsapp";

export default function FloatingWhatsApp({ whatsapp }) {
  return (
    <a
      data-testid="floating-wa-btn"
      href={buildWaUrl(whatsapp, "Halo, saya ingin info unit di PIK2 Residence.")}
      target="_blank"
      rel="noreferrer"
      className="lg:hidden fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 bg-gold text-ink px-5 py-3 shadow-2xl shadow-black/30 small-caps animate-gold-pulse"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.4-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4H8.7c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2 0 1.3.9 2.5 1 2.7.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5 0 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.3-.6-.4M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20"/>
      </svg>
      Chat WhatsApp
    </a>
  );
}
