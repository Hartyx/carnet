import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { ProductCard } from "../../components/public/ProductCard";
import {
  listPublishedProducts,
  listPublicCategories,
} from "../../services/dataService";
import type { CategoryDTO, ProductDTO } from "../../types";

export function CataloguePage(): JSX.Element {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get("categorie") ?? "tous";

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    document.title = "Catalogue des créations — CARNET";
    void Promise.all([listPublicCategories(), listPublishedProducts()]).then(
      ([cats, prods]) => {
        setCategories(cats);
        setProducts(prods);
        setLoading(false);
      }
    );
  }, []);

  useEffect(() => {
    const paramCat = searchParams.get("categorie") ?? "tous";
    setActiveCategory(paramCat);
  }, [searchParams]);

  const handleCategoryChange = (slug: string): void => {
    setActiveCategory(slug);
    const nextParams = new URLSearchParams(searchParams);
    if (slug === "tous") {
      nextParams.delete("categorie");
    } else {
      nextParams.set("categorie", slug);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "tous" || product.category.slug === activeCategory;

      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;

      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery) ||
        (product.materials ?? "").toLowerCase().includes(normalizedQuery) ||
        product.category.name.toLowerCase().includes(normalizedQuery) ||
        product.price.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [products, activeCategory, searchQuery]);

  return (
    <div className="bg-creme pb-24 pt-12 sm:pt-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-terracotta">
            Collection CARNET
          </span>
          <h1 className="mt-3 font-serif text-4xl text-noir sm:text-5xl">
            Catalogue des créations
          </h1>
          <p className="mt-4 text-base leading-relaxed text-marron/85">
            Cliquez sur la photo d&apos;un tableau ou d&apos;un pot artisanal
            pour consulter sa description complète, son tarif et son QR Code de
            règlement direct.
          </p>
        </div>

        {/* Barre de filtres et recherche */}
        <div className="mt-10 space-y-6">
          <div className="flex flex-col justify-between gap-5 border-b border-beige pb-6 md:flex-row md:items-center">
            <div
              role="tablist"
              aria-label="Filtrer par catégorie"
              className="flex flex-wrap items-center gap-2.5"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === "tous"}
                onClick={() => handleCategoryChange("tous")}
                className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                  activeCategory === "tous"
                    ? "bg-noir text-creme"
                    : "border border-beige bg-white text-marron hover:border-marron"
                }`}
              >
                Tous ({products.length})
              </button>

              {categories.map((cat) => {
                const count = products.filter(
                  (p) => p.category.slug === cat.slug
                ).length;
                const isSelected = activeCategory === cat.slug;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleCategoryChange(cat.slug)}
                    className={`px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] transition-all ${
                      isSelected
                        ? "bg-noir text-creme"
                        : "border border-beige bg-white text-marron hover:border-marron"
                    }`}
                  >
                    {cat.name} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-marron/55" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une pièce, matière..."
                aria-label="Rechercher dans le catalogue"
                className="w-full border border-beige bg-white py-2.5 pl-10 pr-9 text-sm text-noir placeholder:text-marron/50 focus:border-terracotta focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Effacer la recherche"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-marron/60 hover:text-noir"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-marron/75">
            <span>
              {filteredProducts.length}{" "}
              {filteredProducts.length > 1
                ? "créations affichées"
                : "création affichée"}
            </span>
            {(activeCategory !== "tous" || searchQuery.trim() !== "") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  handleCategoryChange("tous");
                }}
                className="underline underline-offset-4 hover:text-terracotta"
              >
                Réinitialiser les filtres
              </button>
            )}
          </div>

          {loading ? (
            <div className="py-20 text-center text-sm text-marron/75">
              Chargement des créations...
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 pt-2 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border border-beige bg-white px-6 py-16 text-center">
              <p className="font-serif text-2xl text-noir">
                Aucune création ne correspond à votre recherche
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-marron/75">
                Essayez un autre mot-clé ou parcourez l&apos;ensemble de nos
                collections artisanales.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  handleCategoryChange("tous");
                }}
                className="mt-6 inline-flex items-center bg-terracotta px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark"
              >
                Voir toutes les pièces
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
