import { useEffect, useState } from "react";
import { Link, Navigate, Outlet } from "react-router-dom";
import { ArrowLeft, Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { rememberArea } from "../../lib/adminArea";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../../lib/routes";
import { SuperAdminSidebar } from "./SuperAdminSidebar";
import { AdminNavbar } from "./AdminNavbar";

export function ProtectedSuperAdminLayout(): JSX.Element {
  const { adminProfile, adminEmail, isSuperAdmin, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    rememberArea("super");
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-creme">
        <Loader2 className="h-7 w-7 animate-spin text-terracotta" />
      </div>
    );
  }

  if (!adminProfile || !adminEmail || adminProfile.status !== "approved") {
    return <Navigate to={SUPER_ADMIN_ROUTES.login} replace />;
  }

  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-creme px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-700">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-serif text-3xl text-noir sm:text-4xl">
          Accès réservé au Super Administrateur
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-marron/80">
          Votre compte administrateur est actif pour la gestion du catalogue,
          mais la validation des comptes est réservée au Super Administrateur.
        </p>
        <Link
          to={ADMIN_ROUTES.dashboard}
          className="mt-7 inline-flex items-center gap-2 rounded-lg bg-terracotta px-6 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white hover:bg-terracotta-dark"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour au tableau de bord</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-creme">
      <SuperAdminSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="lg:pl-64">
        <AdminNavbar
          adminEmail={adminEmail}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
