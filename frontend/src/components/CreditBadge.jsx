import { buildWaUrl } from "@/lib/whatsapp";

export default function CreditBadge() {
  return (
    <a
      data-testid="credit-badge"
      href={buildWaUrl("6282117371668", "Halo Noval, saya ingin business inquiry.")}
      target="_blank"
      rel="noreferrer"
      aria-label="Business inquiry"
      style={{
        position: "fixed",
        bottom: 16,
        left: 16,
        zIndex: 9999,
        background: "#0D0D0D",
        color: "#fff",
        borderRadius: 12,
        padding: "10px 16px 10px 14px",
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        textDecoration: "none",
        fontFamily: '"DM Sans", sans-serif',
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        border: "1px solid rgba(201,168,76,0.35)",
        transition: "transform .25s ease, box-shadow .25s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 12px 32px rgba(201,168,76,0.25)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.18)";
      }}
    >
      {/* Gold N mark */}
      <span
        style={{
          width: 30,
          height: 30,
          borderRadius: 999,
          background: "#C9A84C",
          color: "#0D0D0D",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: '"Cormorant Garamond", serif',
          fontWeight: 700,
          fontSize: 16,
          flexShrink: 0,
        }}
      >
        N
      </span>
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.15 }}>
        <span
          style={{
            color: "#C9A84C",
            fontSize: 9,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          Demo Web Tester
        </span>
        <span style={{ color: "#fff", fontSize: 12, fontWeight: 600, marginTop: 2 }}>
          Made by Noval Pratama
        </span>
        <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 10.5, marginTop: 1 }}>
          Business · +62 821-1737-1668
        </span>
      </span>
    </a>
  );
}
