/**
 * Chemins d'accès obscurcis pour sécuriser l'administration et la super-administration.
 * Les chemins classiques (/admin, /login, /superadmin, /wp-admin) renvoient tous une erreur 404.
 * Vous pouvez personnaliser ces slugs secrets dans votre fichier `.env`.
 */

function sanitizeSlug(raw: string | undefined, fallback: string): string {
  const cleaned = (raw ?? "")
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^a-zA-Z0-9-_]/g, "");
  return cleaned.length >= 6 ? cleaned : fallback;
}

export const ADMIN_SECRET_SLUG = sanitizeSlug(
  import.meta.env.VITE_ADMIN_SECRET_SLUG as string | undefined,
  "atelier-prive-k9m4"
);

export const SUPER_ADMIN_SECRET_SLUG = sanitizeSlug(
  import.meta.env.VITE_SUPER_ADMIN_SECRET_SLUG as string | undefined,
  "direction-carnet-x7v2"
);

export const ADMIN_BASE_PATH = `/${ADMIN_SECRET_SLUG}`;
export const SUPER_ADMIN_BASE_PATH = `/${SUPER_ADMIN_SECRET_SLUG}`;

export const ADMIN_ROUTES = {
  base: ADMIN_BASE_PATH,
  login: `${ADMIN_BASE_PATH}/connexion`,
  register: `${ADMIN_BASE_PATH}/creation-compte`,
  forgotPassword: `${ADMIN_BASE_PATH}/reinitialisation-mot-de-passe`,
  dashboard: `${ADMIN_BASE_PATH}/tableau-de-bord`,
  products: `${ADMIN_BASE_PATH}/creations`,
  productNew: `${ADMIN_BASE_PATH}/creations/nouvelle`,
  productEdit: (id: string): string => `${ADMIN_BASE_PATH}/creations/${id}`,
  settings: `${ADMIN_BASE_PATH}/configuration`,
} as const;

export const SUPER_ADMIN_ROUTES = {
  base: SUPER_ADMIN_BASE_PATH,
  login: `${SUPER_ADMIN_BASE_PATH}/connexion`,
  approvals: `${SUPER_ADMIN_BASE_PATH}/habilitations`,
  descriptions: `${SUPER_ADMIN_BASE_PATH}/descriptions`,
  history: `${SUPER_ADMIN_BASE_PATH}/historique`,
  transactions: `${SUPER_ADMIN_BASE_PATH}/transactions`,
} as const;
