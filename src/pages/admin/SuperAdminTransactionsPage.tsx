import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Banknote,
  Loader2,
  RefreshCw,
  Search,
  ShoppingBag,
  Undo2,
} from "lucide-react";
import { SuperAdminTabs } from "../../components/admin/SuperAdminTabs";
import { formatDateTime } from "../../lib/activityLabels";
import { formatAriary } from "../../lib/price";
import { listTransactions } from "../../services/activityService";
import type { TransactionDTO } from "../../types";

export function SuperAdminTransactionsPage(): JSX.Element {
  const [transactions, setTransactions] = useState<TransactionDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      setTransactions(await listTransactions());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les transactions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Transactions — Super Admin CARNET";
    void load();
  }, [load]);

  const stats = useMemo(() => {
    const sales = transactions.filter((t) => t.type === "sale");
    const cancelled = transactions.filter((t) => t.type === "sale_cancelled");
    const sum = (list: TransactionDTO[]): number =>
      list.reduce((acc, t) => acc + (t.amount ?? 0), 0);
    return {
      salesCount: sales.length,
      cancelledCount: cancelled.length,
      netRevenue: sum(sales) - sum(cancelled),
    };
  }, [transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return transactions;
    return transactions.filter(
      (t) =>
        t.productName.toLowerCase().includes(q) ||
        t.actorEmail.toLowerCase().includes(q) ||
        t.actorName.toLowerCase().includes(q) ||
        t.priceLabel.toLowerCase().includes(q)
    );
  }, [transactions, search]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-noir sm:text-4xl">
          Historique des transactions
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-marron/80">
          Chaque vente enregistrée via le bouton « Vendu » d&apos;une fiche
          produit, avec le prix, la date et l&apos;administrateur concerné.
        </p>
      </div>

      <SuperAdminTabs />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-beige bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-marron/75">
              Ventes
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
              <ShoppingBag className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-noir">
            {stats.salesCount}
          </p>
        </div>
        <div className="rounded-xl border border-beige bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-marron/75">
              Chiffre d&apos;affaires net
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-terracotta/10 text-terracotta">
              <Banknote className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-3xl font-semibold text-noir">
            {formatAriary(stats.netRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-marron/60">
            Ventes avec un prix chiffré, ventes annulées déduites.
          </p>
        </div>
        <div className="rounded-xl border border-beige bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-marron/75">
              Ventes annulées
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-800">
              <Undo2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-noir">
            {stats.cancelledCount}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-beige bg-white p-4 shadow-sm">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-marron/50" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Produit, prix, administrateur..."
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
          <p className="font-serif text-2xl text-noir">Aucune transaction</p>
          <p className="mt-2 text-sm text-marron/75">
            Cliquez sur « Vendu » dans la modification d&apos;un produit pour
            enregistrer une vente.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-beige bg-white shadow-card">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-beige bg-creme/50 text-xs uppercase tracking-[0.1em] text-marron/75">
              <tr>
                <th className="px-5 py-3 font-semibold">Date</th>
                <th className="px-5 py-3 font-semibold">Type</th>
                <th className="px-5 py-3 font-semibold">Produit</th>
                <th className="px-5 py-3 font-semibold">Prix</th>
                <th className="px-5 py-3 font-semibold">Enregistré par</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/80">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-creme/30">
                  <td className="whitespace-nowrap px-5 py-3.5 text-xs text-marron/80">
                    {formatDateTime(t.createdAt)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        t.type === "sale"
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-amber-50 text-amber-800"
                      }`}
                    >
                      {t.type === "sale" ? "Vente" : "Vente annulée"}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-serif text-base text-noir">
                    {t.productName}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-terracotta">
                    {t.priceLabel || "Prix sur demande"}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-marron/80">
                    <span className="font-medium text-noir">
                      {t.actorName || t.actorEmail}
                    </span>
                    {t.actorName && (
                      <span className="block font-mono">{t.actorEmail}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
