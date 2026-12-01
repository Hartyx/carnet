import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ExternalLink,
  History,
  LayoutDashboard,
  Receipt,
  Package,
  PlusCircle,
  Settings,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../../lib/routes";
import { listAllAdminProfiles } from "../../services/adminAuthService";

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const ADMIN_LINKS = [
  {
    to: ADMIN_ROUTES.dashboard,
    label: "Tableau de bord",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    to: ADMIN_ROUTES.products,
    label: "Produits",
    icon: Package,
    exact: false,
  },
  {
    to: ADMIN_ROUTES.productNew,
    label: "Ajouter un produit",
    icon: PlusCircle,
    exact: true,
  },
  {
    to: ADMIN_ROUTES.settings,
    label: "Paramètres",
    icon: Settings,
    exact: true,
  },
] as const;

export function AdminSidebar({
  mobileOpen,
  onCloseMobile,
}: AdminSidebarProps): JSX.Element {
  const { pathname } = useLocation();
  const { isSuperAdmin } = useAuth();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    if (!isSuperAdmin) return;
    void listAllAdminProfiles()
      .then((all) => {
        setPendingCount(
          all.filter((p) => p.status === "pending" && p.emailVerified).length
        );
      })
      .catch(() => {});
  }, [isSuperAdmin, pathname]);

  const isLinkActive = (to: string, exact: boolean): boolean => {
    if (exact) return pathname === to;
    if (to === ADMIN_ROUTES.products && pathname === ADMIN_ROUTES.productNew) {
      return false;
    }
    return pathname.startsWith(to);
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-noir text-creme">
      <div>
        <div className="flex h-24 items-center justify-between border-b border-white/10 px-6">
          <Link
            to={ADMIN_ROUTES.dashboard}
            onClick={onCloseMobile}
            className="flex flex-col"
          >
            <img
              src="/images/logo-carnet-light.png"
              alt="CARNET — Art & Peinture"
              className="h-12 w-auto object-contain"
            />
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fermer le menu"
            className="rounded-lg p-1.5 text-beige/80 hover:bg-white/10 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Menu administration" className="mt-6 space-y-1.5 px-3">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            const active = isLinkActive(item.to, item.exact);

            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-terracotta text-white"
                    : "text-beige/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {isSuperAdmin && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <p className="px-4 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-beige/50">
                Direction &amp; Sécurité
              </p>
              <div className="space-y-1.5">
                <Link
                  to={SUPER_ADMIN_ROUTES.approvals}
                  onClick={onCloseMobile}
                  className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    pathname === SUPER_ADMIN_ROUTES.approvals
                      ? "bg-amber-600 text-white"
                      : "border border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                    <span>Comptes &amp; habilitations</span>
                  </span>
                  {pendingCount > 0 && (
                    <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold text-white">
                      {pendingCount}
                    </span>
                  )}
                </Link>
                <Link
                  to={SUPER_ADMIN_ROUTES.history}
                  onClick={onCloseMobile}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    pathname === SUPER_ADMIN_ROUTES.history
                      ? "bg-amber-600 text-white"
                      : "border border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 hover:text-white"
                  }`}
                >
                  <History className="h-4 w-4 shrink-0" />
                  <span>Historique d&apos;activité</span>
                </Link>
                <Link
                  to={SUPER_ADMIN_ROUTES.transactions}
                  onClick={onCloseMobile}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                    pathname === SUPER_ADMIN_ROUTES.transactions
                      ? "bg-amber-600 text-white"
                      : "border border-amber-500/30 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20 hover:text-white"
                  }`}
                >
                  <Receipt className="h-4 w-4 shrink-0" />
                  <span>Transactions</span>
                </Link>
              </div>
            </div>
          )}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-between rounded-lg border border-white/15 px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-beige/90 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span>Voir le site public</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        {navContent}
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-noir/60"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
