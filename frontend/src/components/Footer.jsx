import { Instagram, Facebook, Linkedin, MessageCircle } from "lucide-react";
import { buildWaUrl } from "@/lib/whatsapp";

export default function Footer({ whatsapp }) {
  return (
    <footer id="kontak" data-testid="site-footer" className="bg-ink text-white">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-20 grid md:grid-cols-3 gap-14">
        <div>
          <h3 className="font-serif text-3xl">
            PIK<span className="text-gold">2</span> Residence
          </h3>
          <p className="small-caps text-gold mt-3">Luxury Living at PIK2</p>
          <p className="text-white/60 mt-6 max-w-xs leading-relaxed">
            10 unit eksklusif siap huni di jantung PIK2, Jakarta Utara.
            Hunian premium dengan layanan personal.
          </p>
        </div>

        <div>
          <p className="small-caps text-white/40 mb-5">Quick Links</p>
          <ul className="space-y-3 text-white/85">
            <li><a href="#units" className="hover:text-gold transition-colors">Unit Tersedia</a></li>
            <li><a href="#fasilitas" className="hover:text-gold transition-colors">Fasilitas</a></li>
            <li><a href="#lokasi" className="hover:text-gold transition-colors">Lokasi</a></li>
            <li><a href="#kontak" className="hover:text-gold transition-colors">Kontak</a></li>
          </ul>
        </div>

        <div>
          <p className="small-caps text-white/40 mb-5">Contact</p>
          <ul className="space-y-3 text-white/85">
            <li className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 text-gold" strokeWidth={1.5} />
              <a href={buildWaUrl(whatsapp)} target="_blank" rel="noreferrer" className="hover:text-gold">
                +62 821-1737-1668
              </a>
            </li>
            <li>Jam Operasional: 09.00 — 21.00 WIB</li>
            <li>Email: hello@pik2residence.com</li>
          </ul>
          <div className="flex items-center gap-3 mt-6">
            <a href="#" aria-label="Instagram" className="h-9 w-9 inline-flex items-center justify-center border border-white/15 hover:border-gold hover:text-gold transition-colors"><Instagram className="h-4 w-4" strokeWidth={1.5} /></a>
            <a href="#" aria-label="Facebook" className="h-9 w-9 inline-flex items-center justify-center border border-white/15 hover:border-gold hover:text-gold transition-colors"><Facebook className="h-4 w-4" strokeWidth={1.5} /></a>
            <a href="#" aria-label="LinkedIn" className="h-9 w-9 inline-flex items-center justify-center border border-white/15 hover:border-gold hover:text-gold transition-colors"><Linkedin className="h-4 w-4" strokeWidth={1.5} /></a>
          </div>
        </div>
      </div>
      <div className="border-t border-gold/40">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-6 text-center text-white/50 text-xs">
          © 2025 PIK2 Residence. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
