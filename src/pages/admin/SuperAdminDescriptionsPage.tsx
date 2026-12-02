import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Save,
  Search,
} from "lucide-react";
import { SuperAdminTabs } from "../../components/admin/SuperAdminTabs";
import {
  listAdminProducts,
  updateProductDescription,
} from "../../services/dataService";
import type { ProductDTO } from "../../types";

export function SuperAdminDescriptionsPage(): JSX.Element {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const load = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const list = await listAdminProducts();
      setProducts(list);
      setDrafts(Object.fromEntries(list.map((p) => [p.id, p.description])));
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Chargement impossible.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Descriptions produits — Super Admin CARNET";
    void load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q)
    );
  }, [products, search]);

  const handleSave = async (product: ProductDTO): Promise<void> => {
    setSavingId(product.id);
    setFeedback(null);
    try {
      const updated = await updateProductDescription(
        product.id,
        drafts[product.id] ?? ""
      );
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setDrafts((prev) => ({ ...prev, [updated.id]: updated.description }));
      setFeedback({
        type: "success",
        text: `La description de « ${updated.name} » a été enregistrée.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Enregistrement impossible.",
      });
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-noir sm:text-4xl">
          Descriptions des produits
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-marron/80">
          Modifiez le texte de présentation de chaque création. Chaque
          modification est enregistrée dans l&apos;historique d&apos;activité.
        </p>
      </div>

      <SuperAdminTabs />

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-marron/50" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher un produit ou une catégorie..."
          className="w-full rounded-lg border border-beige bg-white py-2.5 pl-10 pr-4 text-sm text-noir focus:border-terracotta focus:outline-none"
        />
      </div>

      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-beige bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-terracotta" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-beige bg-white p-12 text-center shadow-card">
          <p className="font-serif text-2xl text-noir">Aucun produit trouvé</p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((product) => {
            const draft = drafts[product.id] ?? "";
            const dirty = draft !== product.description;
            return (
              <article
                key={product.id}
                className="rounded-xl border border-beige bg-white p-5 shadow-card"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.images[0] || "/images/hero-carnet.jpg"}
                    alt={product.name}
                    className="h-14 w-14 shrink-0 rounded-lg border border-beige object-cover"
                  />
                  <div className="min-w-0">
                    <h2 className="truncate font-serif text-xl text-noir">
                      {product.name}
                    </h2>
                    <p className="text-xs text-marron/75">
                      {product.category.name} •{" "}
                      {product.price || "Prix sur demande"}
                      {product.isSold ? " • Vendu" : ""}
                    </p>
                  </div>
                </div>

                <textarea
                  rows={6}
                  value={draft}
                  onChange={(e) =>
                    setDrafts((prev) => ({
                      ...prev,
                      [product.id]: e.target.value,
                    }))
                  }
                  aria-label={`Description de ${product.name}`}
                  className="mt-4 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm leading-relaxed text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                />

                <div className="mt-3 flex items-center justify-between gap-3">
                  <span className="text-xs text-marron/60">
                    {draft.trim().length} caractères
                    {dirty ? " • modifications non enregistrées" : ""}
                  </span>
                  <div className="flex gap-2">
                    {dirty && (
                      <button
                        type="button"
                        onClick={() =>
                          setDrafts((prev) => ({
                            ...prev,
                            [product.id]: product.description,
                          }))
                        }
                        className="rounded-lg border border-beige px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-marron hover:bg-creme"
                      >
                        Annuler
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={!dirty || savingId === product.id}
                      onClick={() => void handleSave(product)}
                      className="inline-flex items-center gap-2 rounded-lg bg-terracotta px-5 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-terracotta-dark disabled:opacity-50"
                    >
                      {savingId === product.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      <span>Enregistrer</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
