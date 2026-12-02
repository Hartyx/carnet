import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ExternalLink, Loader2, LogOut, Menu, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../../lib/routes";
import { ConfirmDialog } from "./ConfirmDialog";

interface AdminNavbarProps {
  adminEmail: string;
  onOpenMobileMenu: () => void;
}

export function AdminNavbar({
  adminEmail,
  onOpenMobileMenu,
}: AdminNavbarProps): JSX.Element {
  const { adminProfile, isSuperAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const inSuperArea = pathname.startsWith(SUPER_ADMIN_ROUTES.base);
  const [loggingOut, setLoggingOut] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleLogout = async (): Promise<void> => {
    setLoggingOut(true);
    try {
      const wasSuperAdminArea = inSuperArea;
      await signOut();
      setConfirmOpen(false);
      navigate(
        wasSuperAdminArea ? SUPER_ADMIN_ROUTES.login : ADMIN_ROUTES.login,
        { replace: true }
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-beige bg-white/95 px-4 backdrop-blur-sm sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Ouvrir le menu d'administration"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-beige text-noir hover:bg-creme lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <span className="text-xs font-medium uppercase tracking-[0.16em] text-marron/70">
          {inSuperArea
            ? "Espace Super Administrateur"
            : isSuperAdmin
              ? "Espace privé CARNET — mode Admin"
              : "Espace privé CARNET"}
        </span>

        {isSuperAdmin && (
          <span className="hidden items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 sm:inline-flex">
            <ShieldCheck className="h-3 w-3" />
            Super Admin
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden text-right sm:block">
          {adminProfile?.fullName && (
            <p className="text-xs font-semibold text-noir">
              {adminProfile.fullName}
            </p>
          )}
          <p className="text-[11px] text-marron/80">{adminEmail}</p>
        </div>

        <Link
          to="/"
          className="hidden items-center gap-2 rounded-lg border border-terracotta/40 px-3.5 py-2 text-xs font-medium text-terracotta transition-colors hover:bg-terracotta hover:text-white md:inline-flex"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          <span>Interface client</span>
        </Link>

        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={loggingOut}
          className="inline-flex items-center gap-2 rounded-lg border border-beige px-3.5 py-2 text-xs font-medium text-marron transition-colors hover:border-marron hover:bg-creme hover:text-noir disabled:opacity-50"
        >
          {loggingOut ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <LogOut className="h-3.5 w-3.5" />
          )}
          <span>Déconnexion</span>
        </button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Se déconnecter ?"
        description="Voulez-vous vraiment quitter votre espace privé ? Vous devrez vous reconnecter pour gérer le catalogue."
        confirmLabel="Oui, me déconnecter"
        cancelLabel="Rester connecté"
        isLoading={loggingOut}
        onConfirm={() => void handleLogout()}
        onCancel={() => setConfirmOpen(false)}
      />
    </header>
  );
}
