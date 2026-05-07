import { useEffect, useState } from "react";
import api from "@/lib/api";
import { DEFAULT_WA } from "@/lib/whatsapp";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/sections/Hero";
import TrustBar from "@/sections/TrustBar";
import UnitGrid from "@/sections/UnitGrid";
import USP from "@/sections/USP";
import Location from "@/sections/Location";
import Testimonials from "@/sections/Testimonials";
import CTABanner from "@/sections/CTABanner";

export default function Landing() {
  const [units, setUnits] = useState([]);
  const [whatsapp, setWhatsapp] = useState(DEFAULT_WA);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [u, c] = await Promise.all([
          api.get("/units"),
          api.get("/config"),
        ]);
        setUnits(u.data);
        setWhatsapp(c.data.whatsapp || DEFAULT_WA);
      } catch (e) {
        console.error("Failed to load", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div data-testid="landing-page" className="min-h-screen flex flex-col">
      <Navbar whatsapp={whatsapp} />
      <Hero whatsapp={whatsapp} />
      <TrustBar />
      {loading ? (
        <div className="py-32 text-center text-foreground/40 small-caps">Memuat unit…</div>
      ) : (
        <UnitGrid units={units} whatsapp={whatsapp} />
      )}
      <USP />
      <Location />
      <Testimonials />
      <CTABanner whatsapp={whatsapp} />
      <Footer whatsapp={whatsapp} />
    </div>
  );
}
