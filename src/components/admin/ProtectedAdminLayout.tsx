import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { rememberArea } from "../../lib/adminArea";
import { ADMIN_ROUTES } from "../../lib/routes";
import { AdminSidebar } from "./AdminSidebar";
import { AdminNavbar } from "./AdminNavbar";

export function ProtectedAdminLayout(): JSX.Element {
  const { adminProfile, adminEmail, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    rememberArea("admin");
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-creme">
        <Loader2 className="h-7 w-7 animate-spin text-terracotta" />
      </div>
    );
  }

  if (
    !adminProfile ||
    !adminEmail ||
    adminProfile.status !== "approved" ||
    !adminProfile.emailVerified
  ) {
    return <Navigate to={ADMIN_ROUTES.login} replace />;
  }

  return (
    <div className="min-h-screen bg-creme">
      <AdminSidebar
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
