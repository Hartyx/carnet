import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ExternalLink,
  FileText,
  History,
  Store,
  Receipt,
  ShieldCheck,
  X,
} from "lucide-react";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../../lib/routes";
import { listAllAdminProfiles } from "../../services/adminAuthService";

interface SuperAdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const LINKS = [
  { to: SUPER_ADMIN_ROUTES.approvals, label: "Comptes & habilitations", icon: ShieldCheck },
  { to: SUPER_ADMIN_ROUTES.site, label: "Description du site", icon: FileText },
  { to: SUPER_ADMIN_ROUTES.history, label: "Historique d'activité", icon: History },
  { to: SUPER_ADMIN_ROUTES.transactions, label: "Transactions", icon: Receipt },
] as const;

export function SuperAdminSidebar({
  mobileOpen,
  onCloseMobile,
}: SuperAdminSidebarProps): JSX.Element {
  const { pathname } = useLocation();
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    void listAllAdminProfiles()
      .then((all) =>
        setPendingCount(
          all.filter((p) => p.status === "pending" && p.emailVerified).length
        )
      )
      .catch(() => {});
  }, [pathname]);

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-noir text-creme">
      <div>
        <div className="flex h-24 items-center justify-between border-b border-white/10 px-6">
          <Link to={SUPER_ADMIN_ROUTES.approvals} onClick={onCloseMobile}>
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

        <p className="px-7 pt-6 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-400">
          Direction &amp; Sécurité
        </p>
        <nav aria-label="Menu Super Admin" className="mt-3 space-y-1.5 px-3">
          {LINKS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={onCloseMobile}
                className={`flex items-center justify-between rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-amber-600 text-white"
                    : "text-beige/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.to === SUPER_ADMIN_ROUTES.approvals && pendingCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-terracotta px-1.5 text-[11px] font-bold text-white">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-white/10 p-4">
        <Link
          to={ADMIN_ROUTES.dashboard}
          onClick={onCloseMobile}
          className="flex items-center justify-between rounded-lg bg-terracotta px-4 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-terracotta-dark"
        >
          <span>Passer en mode Admin</span>
          <Store className="h-3.5 w-3.5" />
        </Link>
        <Link
          to="/"
          className="flex items-center justify-between rounded-lg border border-white/15 px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-beige/90 transition-colors hover:bg-white/10 hover:text-white"
        >
          <span>Voir l&apos;interface client</span>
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
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-noir/60" onClick={onCloseMobile} />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
