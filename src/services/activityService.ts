import { parsePrice } from "../lib/price";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import type {
  ActivityAction,
  ActivityEntity,
  ActivityLogDTO,
  AdminProfileDTO,
  TransactionDTO,
  TransactionType,
} from "../types";

/**
 * Journal d'activité (qui a fait quoi) et historique des transactions (ventes).
 * - Supabase : tables `activity_logs` et `transactions` (lecture réservée au Super Admin).
 * - Mode aperçu local : localStorage.
 * Une erreur de journalisation ne doit JAMAIS bloquer l'action principale.
 */

const LS_LOGS_KEY = "carnet_activity_logs_v1";
const LS_TX_KEY = "carnet_transactions_v1";
const MAX_LOCAL_ENTRIES = 1000;

let currentActor: AdminProfileDTO | null = null;

export function setCurrentActor(profile: AdminProfileDTO | null): void {
  currentActor = profile;
}

function readLocal<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, list: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(list.slice(0, MAX_LOCAL_ENTRIES)));
  } catch {
    // quota / navigation privée : ignoré
  }
}

export interface LogInput {
  action: ActivityAction;
  entityType: ActivityEntity;
  entityId?: string;
  entityLabel?: string;
  details?: string;
  /** Acteur explicite (ex. connexion, où le contexte n'est pas encore à jour). */
  actor?: Pick<AdminProfileDTO, "id" | "email" | "fullName"> | null;
}

export async function logActivity(input: LogInput): Promise<void> {
  try {
    const actor = input.actor ?? currentActor;
    const entry: ActivityLogDTO = {
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      actorId: actor?.id ?? null,
      actorEmail: actor?.email ?? "inconnu",
      actorName: actor?.fullName ?? "",
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? "",
      entityLabel: input.entityLabel ?? "",
      details: input.details ?? "",
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from("activity_logs").insert({
        actor_id: entry.actorId,
        actor_email: entry.actorEmail,
        actor_name: entry.actorName,
        action: entry.action,
        entity_type: entry.entityType,
        entity_id: entry.entityId,
        entity_label: entry.entityLabel,
        details: entry.details,
      });
      return;
    }

    writeLocal(LS_LOGS_KEY, [entry, ...readLocal<ActivityLogDTO>(LS_LOGS_KEY)]);
  } catch {
    // jamais bloquant
  }
}

interface LogRow {
  id: string;
  created_at: string;
  actor_id: string | null;
  actor_email: string | null;
  actor_name: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  entity_label: string | null;
  details: string | null;
}

export async function listActivityLogs(limit = 500): Promise<ActivityLogDTO[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return ((data ?? []) as LogRow[]).map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      actorId: r.actor_id,
      actorEmail: r.actor_email ?? "inconnu",
      actorName: r.actor_name ?? "",
      action: r.action as ActivityAction,
      entityType: r.entity_type as ActivityEntity,
      entityId: r.entity_id ?? "",
      entityLabel: r.entity_label ?? "",
      details: r.details ?? "",
    }));
  }
  return readLocal<ActivityLogDTO>(LS_LOGS_KEY).slice(0, limit);
}

export async function recordTransaction(input: {
  type: TransactionType;
  productId: string | null;
  productName: string;
  priceLabel: string;
}): Promise<void> {
  try {
    const amount = parsePrice(input.priceLabel);
    const tx: TransactionDTO = {
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
      type: input.type,
      productId: input.productId,
      productName: input.productName,
      priceLabel: input.priceLabel,
      amount,
      actorEmail: currentActor?.email ?? "inconnu",
      actorName: currentActor?.fullName ?? "",
    };

    if (isSupabaseConfigured && supabase) {
      await supabase.from("transactions").insert({
        type: tx.type,
        product_id: tx.productId,
        product_name: tx.productName,
        price_label: tx.priceLabel,
        amount: tx.amount,
        actor_id: currentActor?.id ?? null,
        actor_email: tx.actorEmail,
        actor_name: tx.actorName,
      });
      return;
    }
    writeLocal(LS_TX_KEY, [tx, ...readLocal<TransactionDTO>(LS_TX_KEY)]);
  } catch {
    // jamais bloquant
  }
}

interface TxRow {
  id: string;
  created_at: string;
  type: string;
  product_id: string | null;
  product_name: string;
  price_label: string | null;
  amount: number | null;
  actor_email: string | null;
  actor_name: string | null;
}

export async function listTransactions(limit = 500): Promise<TransactionDTO[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw new Error(error.message);
    return ((data ?? []) as TxRow[]).map((r) => ({
      id: r.id,
      createdAt: r.created_at,
      type: r.type === "sale_cancelled" ? "sale_cancelled" : "sale",
      productId: r.product_id,
      productName: r.product_name,
      priceLabel: r.price_label ?? "",
      amount: r.amount === null ? null : Number(r.amount),
      actorEmail: r.actor_email ?? "inconnu",
      actorName: r.actor_name ?? "",
    }));
  }
  return readLocal<TransactionDTO>(LS_TX_KEY).slice(0, limit);
}
