import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  EyeOff,
  Package,
  PlusCircle,
  Settings,
  Star,
} from "lucide-react";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../../lib/routes";
import { useAuth } from "../../context/AuthContext";
import { listAdminProducts } from "../../services/dataService";
import type { ProductDTO } from "../../types";

export function AdminDashboardPage(): JSX.Element {
  const { isSuperAdmin } = useAuth();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Tableau de bord — Administration CARNET";
    void listAdminProducts().then((all) => {
      setProducts(all);
      setLoading(false);
    });
  }, []);

  const totalProducts = products.length;
  const publishedCount = products.filter((p) => p.isPublished).length;
  const draftCount = totalProducts - publishedCount;
  const featuredCount = products.filter((p) => p.isFeatured).length;
  const recentProducts = products.slice(0, 5);

  const stats = [
    {
      label: "Total des produits",
      value: totalProducts,
      icon: Package,
      tone: "text-noir bg-beige/60",
    },
    {
      label: "Publiés en ligne",
      value: publishedCount,
      icon: CheckCircle2,
      tone: "text-emerald-800 bg-emerald-50",
    },
    {
      label: "Brouillons masqués",
      value: draftCount,
      icon: EyeOff,
      tone: "text-amber-800 bg-amber-50",
    },
    {
      label: "Mis en avant (Accueil)",
      value: featuredCount,
      icon: Star,
      tone: "text-terracotta bg-terracotta/10",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-serif text-3xl text-noir sm:text-4xl">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-marron/80">
            Gérez les créations, les prix et les informations de contact de la
            maison CARNET en toute simplicité.
          </p>
        </div>

        <Link
          to={ADMIN_ROUTES.productNew}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-terracotta px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-sm transition-colors hover:bg-terracotta-dark"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Ajouter un produit</span>
        </Link>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-beige bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-[0.12em] text-marron/75">
                  {stat.label}
                </span>
                <span
                  className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${stat.tone}`}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-4 font-serif text-4xl font-semibold text-noir">
                {loading ? "…" : stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Accès rapides */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Link
          to={ADMIN_ROUTES.productNew}
          className="group rounded-xl border border-beige bg-white p-6 transition-all hover:border-terracotta hover:shadow-card"
        >
          <PlusCircle className="h-6 w-6 text-terracotta" />
          <h2 className="mt-3 font-serif text-xl text-noir group-hover:text-terracotta">
            Publier une nouvelle pièce
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-marron/75">
            Ajoutez un tableau ou un pot artisanal avec ses photos, son prix et
            ses dimensions.
          </p>
        </Link>

        <Link
          to={ADMIN_ROUTES.products}
          className="group rounded-xl border border-beige bg-white p-6 transition-all hover:border-terracotta hover:shadow-card"
        >
          <Package className="h-6 w-6 text-terracotta" />
          <h2 className="mt-3 font-serif text-xl text-noir group-hover:text-terracotta">
            Gérer le catalogue
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-marron/75">
            Modifiez les prix, remplacez les photos ou masquez une pièce vendue.
          </p>
        </Link>

        <Link
          to={ADMIN_ROUTES.settings}
          className="group rounded-xl border border-beige bg-white p-6 transition-all hover:border-terracotta hover:shadow-card"
        >
          <Settings className="h-6 w-6 text-terracotta" />
          <h2 className="mt-3 font-serif text-xl text-noir group-hover:text-terracotta">
            Coordonnées &amp; QR Code
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-marron/75">
            Mettez à jour votre numéro WhatsApp, vos informations bancaires ou
            votre QR Code.
          </p>
        </Link>
      </div>

      {isSuperAdmin && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-amber-300 bg-amber-50/70 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-amber-900">
              Super Administration
            </p>
            <p className="mt-1 text-sm text-amber-950">
              Consultez les demandes de création de comptes administrateurs en
              attente de votre approbation.
            </p>
          </div>
          <Link
            to={SUPER_ADMIN_ROUTES.approvals}
            className="shrink-0 rounded-lg bg-noir px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-creme hover:bg-marron"
          >
            Gérer les habilitations →
          </Link>
        </div>
      )}

      {/* Derniers produits */}
      <div className="overflow-hidden rounded-xl border border-beige bg-white shadow-card">
        <div className="flex items-center justify-between border-b border-beige px-6 py-4">
          <h2 className="font-serif text-2xl text-noir">Derniers ajouts</h2>
          <Link
            to={ADMIN_ROUTES.products}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-terracotta hover:text-noir"
          >
            Voir tout →
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-marron/75">
            Chargement...
          </div>
        ) : recentProducts.length === 0 ? (
          <div className="p-8 text-center text-sm text-marron/75">
            Aucun produit enregistré pour le moment.
          </div>
        ) : (
          <div className="divide-y divide-beige/70">
            {recentProducts.map((product) => {
              const thumb = product.images[0] || "/images/hero-carnet.jpg";
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-4 px-6 py-4 hover:bg-creme/40"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <img
                      src={thumb}
                      alt={product.name}
                      className="h-12 w-12 shrink-0 rounded-lg border border-beige object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-medium text-noir">
                        {product.name}
                      </p>
                      <p className="text-xs text-marron/75">
                        {product.category.name} •{" "}
                        <span className="font-semibold text-terracotta">
                          {product.price || "Sur demande"}
                        </span>{" "}
                        • {product.isPublished ? "Publié" : "Brouillon"}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={ADMIN_ROUTES.productEdit(product.id)}
                    className="shrink-0 rounded-lg border border-beige px-3.5 py-2 text-xs font-medium text-marron transition-colors hover:border-marron hover:bg-creme hover:text-noir"
                  >
                    Modifier
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
