import type { ActivityAction } from "../types";

export interface ActivityLabel {
  label: string;
  tone: "green" | "blue" | "red" | "amber" | "stone" | "violet";
}

export const ACTIVITY_LABELS: Record<ActivityAction, ActivityLabel> = {
  product_created: { label: "Produit ajouté", tone: "green" },
  product_updated: { label: "Produit modifié", tone: "blue" },
  product_deleted: { label: "Produit supprimé", tone: "red" },
  product_sold: { label: "Produit vendu", tone: "violet" },
  product_unsold: { label: "Vente annulée", tone: "amber" },
  settings_updated: { label: "Paramètres modifiés", tone: "stone" },
  account_registered: { label: "Demande de compte", tone: "blue" },
  account_created_by_super_admin: { label: "Compte créé", tone: "green" },
  account_approved: { label: "Compte approuvé", tone: "green" },
  account_rejected: { label: "Compte refusé", tone: "red" },
  account_suspended: { label: "Compte suspendu", tone: "amber" },
  account_deleted: { label: "Compte supprimé", tone: "red" },
  role_changed: { label: "Rôle modifié", tone: "violet" },
  login: { label: "Connexion", tone: "stone" },
  logout: { label: "Déconnexion", tone: "stone" },
};

export const TONE_CLASSES: Record<ActivityLabel["tone"], string> = {
  green: "bg-emerald-50 text-emerald-800",
  blue: "bg-sky-50 text-sky-800",
  red: "bg-red-50 text-red-800",
  amber: "bg-amber-50 text-amber-800",
  stone: "bg-stone-100 text-stone-700",
  violet: "bg-violet-50 text-violet-800",
};

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
