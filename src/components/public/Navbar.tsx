import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Lock, Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { ADMIN_ROUTES } from "../../lib/routes";

const NAV_ITEMS = [
  { to: "/", label: "Accueil" },
  { to: "/catalogue", label: "Catalogue" },
  { to: "/a-propos", label: "Notre Histoire" },
  { to: "/paiement", label: "Paiement" },
  { to: "/contact", label: "Contact" },
] as const;

export function Navbar(): JSX.Element {
  const { pathname } = useLocation();
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const isRouteActive = (to: string): boolean => {
    if (to === "/") return pathname === "/";
    if (to === "/catalogue") {
      return pathname.startsWith("/catalogue") || pathname.startsWith("/produit/");
    }
    return pathname.startsWith(to);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-beige/80 bg-creme/95 backdrop-blur-md">
      <div className="mx-auto flex h-24 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Logo officiel CARNET Art & Peinture */}
        <Link
          to="/"
          aria-label="CARNET Art & Peinture — Retour à l'accueil"
          className="flex items-center py-2 focus:outline-none"
        >
          <img
            src="/images/logo-carnet.png"
            alt="CARNET — Art & Peinture"
            className="h-14 w-auto object-contain sm:h-16"
          />
        </Link>

        {/* Navigation Bureau */}
        <nav
          aria-label="Navigation principale"
          className="hidden items-center gap-9 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative py-1 text-sm tracking-wide transition-colors duration-200 ${
                  active
                    ? "font-medium text-terracotta"
                    : "text-marron hover:text-noir"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-1 h-[1.5px] bg-terracotta" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bouton discret ordinateur */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to={ADMIN_ROUTES.login}
            className="inline-flex items-center gap-2 border border-terracotta/40 bg-transparent px-4 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-terracotta transition-all duration-300 hover:border-terracotta hover:bg-terracotta hover:text-white"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Connexion Admin</span>
          </Link>
          <Link
            to="/catalogue"
            className="inline-flex items-center border border-marron/30 bg-transparent px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-noir transition-all duration-300 hover:border-marron hover:bg-marron hover:text-creme"
          >
            Les Créations
          </Link>
        </div>

        {/* Panier */}
        <Link
          to="/panier"
          aria-label={`Panier (${itemCount} article${itemCount > 1 ? "s" : ""})`}
          className="relative ml-auto mr-2 inline-flex h-11 w-11 items-center justify-center rounded-full text-noir transition-colors hover:bg-beige/60 md:ml-0 md:mr-0"
        >
          <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
          {itemCount > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-terracotta px-1 text-[11px] font-semibold text-white">
              {itemCount > 99 ? "99+" : itemCount}
            </span>
          )}
        </Link>

        {/* Bouton Menu Mobile */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          className="inline-flex h-11 w-11 items-center justify-center rounded-full text-noir transition-colors hover:bg-beige/60 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-6 w-6" strokeWidth={1.5} />
          ) : (
            <Menu className="h-6 w-6" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Volet Mobile */}
      {mobileMenuOpen && (
        <div className="border-t border-beige bg-creme px-6 pb-8 pt-4 shadow-editorial md:hidden">
          <nav
            aria-label="Navigation mobile"
            className="flex flex-col divide-y divide-beige/70"
          >
            {NAV_ITEMS.map((item) => {
              const active = isRouteActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`py-4 font-serif text-xl tracking-wide transition-colors ${
                    active ? "font-semibold text-terracotta" : "text-noir"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-6 space-y-3">
            <Link
              to={ADMIN_ROUTES.login}
              className="flex w-full items-center justify-center gap-2 border border-terracotta/50 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-terracotta transition-colors hover:bg-terracotta hover:text-white"
            >
              <Lock className="h-4 w-4" />
              <span>Connexion Admin</span>
            </Link>
            <Link
              to="/catalogue"
              className="flex w-full items-center justify-center bg-marron px-6 py-3.5 text-xs font-medium uppercase tracking-[0.18em] text-creme transition-colors hover:bg-noir"
            >
              Explorer le catalogue
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
