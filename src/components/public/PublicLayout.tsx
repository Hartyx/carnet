import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getReturnPath } from "../../lib/adminArea";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function PublicLayout(): JSX.Element {
  const { pathname } = useLocation();
  const { adminProfile, isSuperAdmin } = useAuth();
  const hasAdminSession =
    adminProfile !== null && adminProfile.status === "approved";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-creme">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {/* Visible uniquement avec une session administrateur active */}
      {hasAdminSession && (
        <Link
          to={getReturnPath(isSuperAdmin)}
          className="fixed bottom-5 left-5 z-50 inline-flex items-center gap-2 rounded-full bg-noir px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-creme shadow-editorial transition-colors hover:bg-terracotta"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Retour à l&apos;administration</span>
        </Link>
      )}
    </div>
  );
}
