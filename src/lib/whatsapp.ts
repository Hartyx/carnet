export function normalizeWhatsAppDigits(rawPhone: string): string {
  const stripped = rawPhone.replace(/[^\d+]/g, "");

  if (stripped.startsWith("+")) {
    return stripped.slice(1).replace(/\D/g, "");
  }
  if (stripped.startsWith("00")) {
    return stripped.slice(2).replace(/\D/g, "");
  }
  if (/^03[23478]\d{7}$/.test(stripped)) {
    return `261${stripped.slice(1)}`;
  }
  return stripped.replace(/\D/g, "");
}

export function formatDisplayPhone(rawPhone: string): string {
  const digits = normalizeWhatsAppDigits(rawPhone);
  if (digits.startsWith("261") && digits.length === 12) {
    return `+261 ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 10)} ${digits.slice(10, 12)}`;
  }
  if (rawPhone.trim().startsWith("+")) {
    return rawPhone.trim();
  }
  return digits ? `+${digits}` : rawPhone;
}

export function buildProductWhatsAppMessage(
  productName: string,
  price?: string
): string {
  const trimmedPrice = (price ?? "").trim();
  if (trimmedPrice) {
    return `Bonjour CARNET, je suis intéressé(e) par votre produit ${productName} (${trimmedPrice}). Pourriez-vous me confirmer sa disponibilité et les informations pour passer commande ?`;
  }
  return `Bonjour CARNET, je suis intéressé(e) par votre produit ${productName}. Pourriez-vous me communiquer son prix et les informations pour passer commande ?`;
}

export function buildGeneralWhatsAppMessage(): string {
  return "Bonjour CARNET, je souhaite obtenir des informations sur vos créations artisanales et connaître vos modalités d'acquisition.";
}

export function buildWhatsAppUrl(rawPhone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(rawPhone);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildCartWhatsAppMessage(
  items: ReadonlyArray<{ name: string; price: string; quantity: number }>,
  totalLabel: string,
  hasUnpriced: boolean
): string {
  const lines = items.map((item, idx) => {
    const price = item.price.trim() ? item.price.trim() : "prix sur demande";
    return `${idx + 1}. ${item.name} × ${item.quantity} — ${price}`;
  });
  const totalLine = hasUnpriced
    ? `Total des articles chiffrés : ${totalLabel} (hors articles sur demande)`
    : `Total : ${totalLabel}`;
  return [
    "Bonjour CARNET, je souhaite commander les créations suivantes :",
    "",
    ...lines,
    "",
    totalLine,
    "",
    "Pourriez-vous me confirmer la disponibilité, les frais de livraison et les modalités de paiement ?",
  ].join("\n");
}
