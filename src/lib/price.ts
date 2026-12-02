/**
 * Les prix des créations sont saisis par l'administrateur en EUROS (ex. « 65 € » ou « 65,50 € »).
 * Ces utilitaires en extraient un montant numérique (total du panier, transactions).
 * Un prix vide ou illisible renvoie `null` (« Prix sur demande »).
 * Les anciens prix en Ariary (« 480 000 Ar ») sont convertis automatiquement (1 € ≈ 5 000 Ar).
 */
const ARIARY_PER_EURO = 5000;

export function parsePrice(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const text = raw.toLowerCase();

  // Ancien format en Ariary : conversion en euros
  if (/\bar\b|ariary/.test(text)) {
    const digits = text.replace(/[^\d]/g, "");
    if (!digits) return null;
    const euros = Math.round(Number.parseInt(digits, 10) / ARIARY_PER_EURO);
    return euros > 0 ? euros : null;
  }

  let cleaned = text.replace(/€|euros?|eur/g, "").replace(/\s/g, "");
  if (!/^[\d.,]+$/.test(cleaned)) return null;

  const lastComma = cleaned.lastIndexOf(",");
  const lastDot = cleaned.lastIndexOf(".");
  const decimalSep = lastComma > lastDot ? "," : lastDot > lastComma ? "." : "";
  if (decimalSep) {
    const thousandSep = decimalSep === "," ? "." : ",";
    const [intPart, decPart = ""] = cleaned.split(decimalSep);
    // « 1.200 » (3 chiffres après le séparateur) est un séparateur de milliers
    if (decPart.length === 3 && !cleaned.includes(thousandSep)) {
      cleaned = `${intPart}${decPart}`;
    } else {
      cleaned = `${intPart.split(thousandSep).join("")}.${decPart}`;
    }
  }

  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) / 100 : null;
}

export function formatEuro(amount: number): string {
  const isInteger = Math.round(amount * 100) % 100 === 0;
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: isInteger ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

/** Convertit un prix saisi en libellé normalisé (« 65 € ») ; chaîne vide si aucun prix ; null si illisible. */
export function normalizeEuroInput(raw: string): string | null {
  if (!raw.trim()) return "";
  const value = parsePrice(raw);
  return value === null ? null : formatEuro(value);
}

/** Valeur numérique à afficher dans le champ de saisie (« 65,5 »). */
export function priceToInputValue(raw: string | undefined | null): string {
  const value = parsePrice(raw);
  return value === null ? "" : String(value).replace(".", ",");
}
