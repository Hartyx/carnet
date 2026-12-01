import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  PlusCircle,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { ADMIN_ROUTES } from "../../lib/routes";
import {
  deleteProduct,
  listAdminProducts,
  listPublicCategories,
} from "../../services/dataService";
import type { CategoryDTO, ProductDTO } from "../../types";

export function AdminProductsPage(): JSX.Element {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("tous");
  const [statusFilter, setStatusFilter] = useState<
    "tous" | "publie" | "brouillon"
  >("tous");

  const [productToDelete, setProductToDelete] = useState<ProductDTO | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Produits — Administration CARNET";
    void Promise.all([listAdminProducts(), listPublicCategories(false)]).then(
      ([prods, cats]) => {
        setProducts(prods);
        setCategories(cats);
        setLoading(false);
      }
    );
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "tous" && p.category.slug !== categoryFilter) {
        return false;
      }
      if (statusFilter === "publie" && !p.isPublished) return false;
      if (statusFilter === "brouillon" && p.isPublished) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q) ||
        p.price.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleConfirmDelete = async (): Promise<void> => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      await deleteProduct(productToDelete.id);
      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setToastMessage(`« ${productToDelete.name} » a été supprimé.`);
      setProductToDelete(null);
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err) {
      alert(
        err instanceof Error ? err.message : "Impossible de supprimer ce produit."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl text-noir sm:text-4xl">
            Catalogue Produits
          </h1>
          <p className="mt-1 text-sm text-marron/80">
            {products.length} {products.length > 1 ? "créations" : "création"}{" "}
            enregistrée{products.length > 1 ? "s" : ""}
          </p>
        </div>

        <Link
          to={ADMIN_ROUTES.productNew}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-terracotta px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-sm hover:bg-terracotta-dark"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Nouveau produit</span>
        </Link>
      </div>

      {toastMessage && (
        <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          <CheckCircle2 className="h-4 w-4 text-emerald-700" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Barre de filtres */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-beige bg-white p-4 shadow-sm sm:grid-cols-12">
        <div className="relative sm:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-marron/50" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par nom, prix..."
            className="w-full rounded-lg border border-beige bg-creme/40 py-2.5 pl-10 pr-4 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
          />
        </div>

        <div className="sm:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filtrer par catégorie"
            className="w-full rounded-lg border border-beige bg-creme/40 px-3 py-2.5 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
          >
            <option value="tous">Toutes les catégories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "tous" | "publie" | "brouillon"
              )
            }
            aria-label="Filtrer par statut"
            className="w-full rounded-lg border border-beige bg-creme/40 px-3 py-2.5 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
          >
            <option value="tous">Tous les statuts</option>
            <option value="publie">Publiés uniquement</option>
            <option value="brouillon">Brouillons uniquement</option>
          </select>
        </div>
      </div>

      {/* Liste des produits */}
      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-beige bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-terracotta" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="rounded-xl border border-beige bg-white p-12 text-center shadow-card">
          <p className="font-serif text-2xl text-noir">Aucun produit trouvé</p>
          <p className="mt-2 text-sm text-marron/75">
            Modifiez vos filtres ou ajoutez une nouvelle création.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-beige bg-white shadow-card">
          <div className="divide-y divide-beige/80">
            {filteredProducts.map((product) => {
              const thumb = product.images[0] || "/images/hero-carnet.jpg";

              return (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-creme/30 sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <img
                      src={thumb}
                      alt={product.name}
                      className="h-16 w-16 shrink-0 rounded-lg border border-beige object-cover"
                    />

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={ADMIN_ROUTES.productEdit(product.id)}
                          className="truncate font-serif text-xl font-medium text-noir hover:text-terracotta"
                        >
                          {product.name}
                        </Link>

                        {product.isFeatured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-terracotta/15 px-2.5 py-0.5 text-[11px] font-semibold text-terracotta">
                            <Star className="h-3 w-3 fill-current" />
                            Accueil
                          </span>
                        )}
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2.5 text-xs text-marron/75">
                        <span>{product.category.name}</span>
                        <span>•</span>
                        <span className="font-semibold text-terracotta">
                          {product.price || "Prix sur demande"}
                        </span>
                        <span>•</span>
                        <span>
                          {product.images.length}{" "}
                          {product.images.length > 1 ? "photos" : "photo"}
                        </span>
                        <span>•</span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            product.isPublished
                              ? "bg-emerald-50 text-emerald-800"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {product.isPublished ? "Publié" : "Brouillon"}
                        </span>
                        {product.isSold && (
                          <span className="inline-flex rounded-full bg-noir px-2.5 py-0.5 text-[11px] font-semibold text-creme">
                            Vendu
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-beige/60 pt-3 sm:border-t-0 sm:pt-0">
                    {product.isPublished && (
                      <Link
                        to={`/produit/${product.slug}`}
                        target="_blank"
                        title="Voir sur le site public"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-beige text-marron hover:border-marron hover:text-noir"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    )}

                    <Link
                      to={ADMIN_ROUTES.productEdit(product.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-creme/50 px-3.5 py-2 text-xs font-semibold text-noir hover:border-marron hover:bg-beige/60"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Modifier</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setProductToDelete(product)}
                      aria-label={`Supprimer ${product.name}`}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50/50 text-red-700 hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(productToDelete)}
        title="Supprimer ce produit ?"
        description={
          productToDelete
            ? `Êtes-vous sûr de vouloir supprimer « ${productToDelete.name} » ? Cette action est définitive.`
            : ""
        }
        isLoading={isDeleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setProductToDelete(null)}
      />
    </div>
  );
}
