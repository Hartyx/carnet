/**
 * Les prix des créations sont saisis librement par l'administrateur
 * (ex. « 480 000 Ar »). Ces utilitaires en extraient un montant numérique
 * pour calculer le total du panier. Un prix vide ou non numérique renvoie
 * `null` (« Prix sur demande »).
 */
export function parsePrice(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;
  const value = Number.parseInt(digits, 10);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function formatAriary(amount: number): string {
  const grouped = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${grouped} Ar`;
}
