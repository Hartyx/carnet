import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "./routes";

export type AdminArea = "admin" | "super";
const KEY = "carnet_admin_area";

/** Mémorise le dernier espace visité pour le bouton « Retour à l'administration » du site client. */
export function rememberArea(area: AdminArea): void {
  try {
    sessionStorage.setItem(KEY, area);
  } catch {
    // ignoré
  }
}

export function getReturnPath(isSuperAdmin: boolean): string {
  try {
    if (isSuperAdmin && sessionStorage.getItem(KEY) === "super") {
      return SUPER_ADMIN_ROUTES.approvals;
    }
  } catch {
    // ignoré
  }
  return ADMIN_ROUTES.dashboard;
}
