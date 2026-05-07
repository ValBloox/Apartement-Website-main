import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, BedDouble, Bath, Maximize2, Building2, Check, MapPin, ExternalLink } from "lucide-react";
import api from "@/lib/api";
import { DEFAULT_WA, buildWaUrl, unitInquiryText } from "@/lib/whatsapp";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import LeadModal from "@/components/LeadModal";
import RentCalculator from "@/components/RentCalculator";

export default function UnitDetail() {
  const { slug } = useParams();
  const [unit, setUnit] = useState(null);
  const [whatsapp, setWhatsapp] = useState(DEFAULT_WA);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [leadOpen, setLeadOpen] = useState(false);
  const [intent, setIntent] = useState("book"); // book | survey

  useEffect(() => {
    (async () => {
      try {
        const [u, c] = await Promise.all([
          api.get(`/units/${slug}`),
          api.get(`/config`),
        ]);
        setUnit(u.data);
        setWhatsapp(c.data.whatsapp || DEFAULT_WA);
      } catch (e) {
        setUnit(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Navbar whatsapp={whatsapp} />
        <div className="min-h-screen pt-32 text-center text-foreground/40 small-caps">Memuat unit…</div>
      </>
    );
  }

  if (!unit) {
    return (
      <>
        <Navbar whatsapp={whatsapp} />
        <div className="min-h-screen pt-32 px-6 text-center">
          <p className="font-serif text-4xl">Unit tidak ditemukan</p>
          <Link to="/" className="small-caps text-gold mt-6 inline-block">← Kembali ke beranda</Link>
        </div>
      </>
    );
  }

  const gallery = unit.gallery && unit.gallery.length ? unit.gallery : [unit.image];
  const captions = unit.captions || [];
  const activeCaption = captions[activeImg] || "";
  const address = unit.address || "PIK2, Penjaringan, Jakarta Utara";
  const mapsUrl = unit.map_url
    ? unit.map_url
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address + " " + unit.name)}`;

  const onLeadSuccess = () => {
    const text = intent === "survey"
      ? `Halo, saya ingin menjadwalkan survey untuk ${unit.name}.`
      : unitInquiryText(unit.name);
    const url = buildWaUrl(whatsapp, text);
    window.open(url, "_blank", "noopener,noreferrer");
    setLeadOpen(false);
  };

  return (
    <div data-testid="unit-detail-page" className="min-h-screen flex flex-col">
      <Navbar whatsapp={whatsapp} />

      <section className="pt-[72px] bg-background">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-10">
          <Link to="/" className="small-caps text-foreground/60 hover:text-gold inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" /> Kembali
          </Link>
        </div>
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 mt-6 grid md:grid-cols-3 gap-3 md:gap-4">
          <div className="md:col-span-2 relative aspect-[4/3] overflow-hidden bg-muted">
            <img src={gallery[activeImg]} alt={unit.name} className="w-full h-full object-cover" />
            {activeCaption && (
              <div data-testid="gallery-caption" className="absolute bottom-4 left-4 bg-ink/85 text-white px-4 py-2 small-caps backdrop-blur-sm">
                <span className="text-gold mr-2">·</span>{activeCaption}
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 md:grid-cols-1 gap-3 md:gap-4">
            {gallery.slice(0, 3).map((src, i) => (
              <button
                key={src + i}
                onClick={() => setActiveImg(i)}
                className={`relative aspect-square overflow-hidden border-2 transition-all ${
                  activeImg === i ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <img src={src} alt={`thumb ${i}`} className="w-full h-full object-cover" />
                {captions[i] && (
                  <span className="absolute bottom-1 left-1 right-1 bg-ink/80 text-white text-[10px] tracking-widest uppercase px-2 py-1 truncate">
                    {captions[i]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-background py-16 md:py-20">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2">
            <p className="small-caps text-gold mb-3">{unit.tower}</p>
            <h1 className="font-serif text-5xl md:text-6xl tracking-tight leading-[1.05]">{unit.name}</h1>
            <div className="mt-4 h-px w-24 bg-gold" />

            {/* Address + Maps */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-foreground/70">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gold" strokeWidth={1.5} />
                {address}
              </span>
              <a
                data-testid="unit-maps-link"
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 small-caps text-gold hover:text-foreground transition-colors"
              >
                Buka di Google Maps <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <p className="mt-8 text-foreground/75 leading-relaxed text-lg max-w-2xl">{unit.description}</p>

            <h3 className="font-serif text-3xl mt-14 mb-6">Unit Specifications</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl">
              <Spec Icon={BedDouble} label={`${unit.bedrooms} Bedroom${unit.bedrooms > 1 ? "s" : ""}`} />
              <Spec Icon={Bath} label={`${unit.bathrooms} Bathroom${unit.bathrooms > 1 ? "s" : ""}`} />
              <Spec Icon={Maximize2} label={`${unit.sqm} m²`} />
              <Spec Icon={Building2} label={`Lantai ${unit.floor}`} />
            </div>

            {!unit.is_booked && (
              <div className="mt-12 max-w-md">
                <RentCalculator unit={unit} />
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 self-start border border-foreground/15 p-7 bg-card">
            <p className="font-serif text-3xl text-gold">
              {unit.price_label} <span className="text-base text-foreground/50 font-sans">/ bulan</span>
            </p>
            <div className="mt-6 border-t border-foreground/10 pt-5">
              <p className="small-caps text-foreground/50 mb-3">Unit Highlights</p>
              <ul className="space-y-2.5">
                {unit.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-foreground/85">
                    <Check className="h-4 w-4 text-gold" strokeWidth={1.6} /> {f}
                  </li>
                ))}
              </ul>
            </div>
            {unit.is_booked ? (
              <button disabled className="block w-full text-center mt-7 small-caps bg-foreground/10 text-foreground/40 px-5 py-3.5 cursor-not-allowed">
                Unit Tidak Tersedia
              </button>
            ) : (
              <>
                <button
                  data-testid="detail-cta-wa"
                  onClick={() => { setIntent("book"); setLeadOpen(true); }}
                  className="block w-full text-center mt-7 small-caps bg-foreground text-background px-5 py-3.5 hover:bg-gold hover:text-ink transition-colors"
                >
                  Book via WhatsApp
                </button>
                <button
                  data-testid="detail-cta-survey"
                  onClick={() => { setIntent("survey"); setLeadOpen(true); }}
                  className="block w-full text-center mt-3 small-caps border border-foreground text-foreground px-5 py-3 hover:bg-foreground hover:text-background transition-colors"
                >
                  Jadwalkan Survey
                </button>
              </>
            )}
          </aside>
        </div>
      </section>

      <section className="bg-ink text-white py-20">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <h2 className="font-serif text-4xl text-center mb-14">Amenities</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-12 max-w-3xl mx-auto">
            {unit.amenities.map((a) => (
              <div key={a} className="flex flex-col items-center text-center">
                <div className="h-14 w-14 inline-flex items-center justify-center border border-gold/40 mb-4">
                  <Check className="h-6 w-6 text-gold" strokeWidth={1.4} />
                </div>
                <p className="text-white/85">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {unit.floor_plan && (
        <section className="bg-background py-20">
          <div className="max-w-[1100px] mx-auto px-6 md:px-10 text-center">
            <p className="small-caps text-gold mb-3">Layout</p>
            <h2 className="font-serif text-4xl mb-10">Denah Unit</h2>
            <div className="border border-foreground/10 p-6 md:p-10 bg-card">
              <img src={unit.floor_plan} alt="Floor plan" className="w-full max-h-[480px] object-contain mx-auto" style={{ filter: "grayscale(1)" }} />
            </div>
          </div>
        </section>
      )}

      <Footer whatsapp={whatsapp} />
      <FloatingWhatsApp whatsapp={whatsapp} />

      <LeadModal
        open={leadOpen}
        onClose={() => setLeadOpen(false)}
        unit={unit}
        onSuccess={onLeadSuccess}
      />
    </div>
  );
}

function Spec({ Icon, label }) {
  return (
    <div className="flex flex-col items-center text-center">
      <Icon className="h-10 w-10 text-gold mb-3" strokeWidth={1.2} />
      <p className="small-caps text-foreground/70">{label}</p>
    </div>
  );
}
