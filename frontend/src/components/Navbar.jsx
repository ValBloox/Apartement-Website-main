import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { buildWaUrl } from "@/lib/whatsapp";

const links = [
  { label: "Unit Tersedia", href: "#units" },
  { label: "Fasilitas", href: "#fasilitas" },
  { label: "Lokasi", href: "#lokasi" },
  { label: "Kontak", href: "#kontak" },
];

export default function Navbar({ whatsapp }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const goAnchor = (href) => {
    setOpen(false);
    if (location.pathname !== "/") {
      navigate("/" + href);
      setTimeout(() => {
        const el = document.querySelector(href);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      const el = document.querySelector(href);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header
      data-testid="main-navbar"
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/85 backdrop-blur-xl border-b border-foreground/10 shadow-[0_2px_24px_rgba(0,0,0,0.04)]"
          : "bg-background/60 backdrop-blur-sm border-b border-foreground/5"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 h-[72px] flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          data-testid="logo-link"
          className="group flex flex-col leading-none"
        >
          <span className="font-serif text-2xl font-medium tracking-tight">
            PIK<span className="text-gold">2</span> Residence
          </span>
          <span className="block h-px w-12 bg-gold mt-1 group-hover:w-20 transition-all duration-500" />
        </Link>

        {/* Desktop links */}
        <nav className="hidden lg:flex items-center gap-9">
          {links.map((l) => (
            <button
              key={l.href}
              data-testid={`nav-link-${l.href.replace("#", "")}`}
              onClick={() => goAnchor(l.href)}
              className="small-caps text-foreground/70 hover:text-gold transition-colors"
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <a
            data-testid="navbar-wa-cta"
            href={buildWaUrl(whatsapp, "Halo, saya ingin info unit di PIK2 Residence.")}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-2 bg-foreground text-background px-5 py-2.5 small-caps hover:bg-gold hover:text-ink transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.4-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6.1-.1.3-.3.4-.5.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4H8.7c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2 0 1.3.9 2.5 1 2.7.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5 0 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.3-.6-.4M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20"/></svg>
            Book via WhatsApp
          </a>
          <button
            data-testid="mobile-menu-toggle"
            onClick={() => setOpen((o) => !o)}
            className="lg:hidden h-9 w-9 inline-flex items-center justify-center"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden border-t border-foreground/10 bg-background">
          <div className="px-6 py-6 flex flex-col gap-5">
            {links.map((l) => (
              <button
                key={l.href}
                onClick={() => goAnchor(l.href)}
                className="small-caps text-left text-foreground/80"
              >
                {l.label}
              </button>
            ))}
            <a
              href={buildWaUrl(whatsapp)}
              target="_blank"
              rel="noreferrer"
              className="bg-foreground text-background px-5 py-3 small-caps text-center"
            >
              Book via WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
