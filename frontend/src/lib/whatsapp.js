// WhatsApp deep-link helper
export const DEFAULT_WA = "6282117371668";

export function buildWaUrl(number, text) {
  const cleaned = String(number || DEFAULT_WA).replace(/[^0-9]/g, "");
  const msg = encodeURIComponent(text || "Halo, saya tertarik dengan unit di PIK2 Residence.");
  return `https://wa.me/${cleaned}?text=${msg}`;
}

export function unitInquiryText(unitName) {
  return `Halo, saya tertarik dengan ${unitName} di PIK2 Residence. Apakah masih tersedia?`;
}
