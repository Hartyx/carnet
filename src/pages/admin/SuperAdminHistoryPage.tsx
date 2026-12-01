import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2, RefreshCw, Search } from "lucide-react";
import { SuperAdminTabs } from "../../components/admin/SuperAdminTabs";
import {
  ACTIVITY_LABELS,
  TONE_CLASSES,
  formatDateTime,
} from "../../lib/activityLabels";
import { listActivityLogs } from "../../services/activityService";
import type { ActivityEntity, ActivityLogDTO } from "../../types";

type Filter = "all" | ActivityEntity;

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: "all", label: "Tout" },
  { key: "product", label: "Produits" },
  { key: "account", label: "Comptes" },
  { key: "auth", label: "Connexions" },
  { key: "settings", label: "Paramètres" },
];

export function SuperAdminHistoryPage(): JSX.Element {
  const [logs, setLogs] = useState<ActivityLogDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      setLogs(await listActivityLogs());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger l'historique."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Historique d'activité — Super Admin CARNET";
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((l) => {
      if (filter !== "all" && l.entityType !== filter) return false;
      if (!q) return true;
      return (
        l.actorEmail.toLowerCase().includes(q) ||
        l.actorName.toLowerCase().includes(q) ||
        l.entityLabel.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        ACTIVITY_LABELS[l.action].label.toLowerCase().includes(q)
      );
    });
  }, [logs, filter, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-noir sm:text-4xl">
          Historique d&apos;activité
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-marron/80">
          Journal réel de toutes les actions : qui a ajouté, modifié, vendu ou
          supprimé un produit, qui a créé, approuvé ou suspendu un compte, et
          chaque connexion.
        </p>
      </div>

      <SuperAdminTabs />

      <div className="flex flex-col justify-between gap-4 rounded-xl border border-beige bg-white p-4 shadow-sm lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                filter === f.key
                  ? "bg-noir text-creme"
                  : "border border-beige bg-creme/40 text-marron hover:border-marron"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-marron/50" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Acteur, produit, détail..."
              className="w-full rounded-lg border border-beige bg-creme/40 py-2 pl-10 pr-4 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => void load()}
            aria-label="Actualiser"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-beige text-marron hover:border-marron hover:text-noir"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-beige bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-terracotta" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-beige bg-white p-12 text-center shadow-card">
          <p className="font-serif text-2xl text-noir">Aucune activité</p>
          <p className="mt-2 text-sm text-marron/75">
            Les actions des administrateurs apparaîtront ici dès qu&apos;elles
            seront effectuées.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-beige bg-white shadow-card">
          <p className="border-b border-beige/80 bg-creme/40 px-5 py-2.5 text-xs text-marron/75">
            {filtered.length} événement{filtered.length > 1 ? "s" : ""}
          </p>
          <ul className="divide-y divide-beige/80">
            {filtered.map((log) => {
              const meta = ACTIVITY_LABELS[log.action] ?? {
                label: log.action,
                tone: "stone" as const,
              };
              return (
                <li
                  key={log.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-start sm:gap-5 sm:p-5"
                >
                  <div className="w-44 shrink-0 text-xs text-marron/75">
                    {formatDateTime(log.createdAt)}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${TONE_CLASSES[meta.tone]}`}
                      >
                        {meta.label}
                      </span>
                      {log.entityLabel && (
                        <span className="font-serif text-lg text-noir">
                          {log.entityLabel}
                        </span>
                      )}
                    </div>
                    {log.details && (
                      <p className="text-sm text-marron/85">{log.details}</p>
                    )}
                    <p className="text-xs text-marron/70">
                      Par{" "}
                      <span className="font-medium text-noir">
                        {log.actorName || log.actorEmail}
                      </span>
                      {log.actorName && (
                        <span className="font-mono"> ({log.actorEmail})</span>
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
