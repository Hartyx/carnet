import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Info, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { LoginMethods } from "../../components/admin/LoginMethods";
import { SUPER_ADMIN_ROUTES } from "../../lib/routes";

export function SuperAdminLoginPage(): JSX.Element {
  const { isSuperAdmin, loading: authLoading, isDemoMode } = useAuth();
  const navigate = useNavigate();

  if (!authLoading && isSuperAdmin) {
    return <Navigate to={SUPER_ADMIN_ROUTES.approvals} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-noir px-4 py-12 text-creme sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <img
              src="/images/logo-carnet-light.png"
              alt="CARNET — Art & Peinture"
              className="mx-auto h-20 w-auto object-contain"
            />
          </Link>
          <p className="mt-3 text-xs uppercase tracking-[0.24em] text-amber-400">
            Direction &amp; Super Administration
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-white/15 bg-white p-8 text-noir shadow-editorial sm:p-10">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-800">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-serif text-2xl text-noir">
                Portail Super Admin
              </h1>
              <p className="text-xs text-marron/75">
                Validation et révocation des comptes administrateurs
              </p>
            </div>
          </div>

          {isDemoMode && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">Compte Super Admin de démo :</p>
                <p className="mt-1">
                  <code className="font-mono font-semibold">
                    superadmin@carnet-madagascar.com
                  </code>{" "}
                  /{" "}
                  <code className="font-mono font-semibold">
                    CarnetSuper2026!
                  </code>
                </p>
              </div>
            </div>
          )}

          <LoginMethods
            requireSuperAdmin
            submitLabel="Accéder aux habilitations"
            emailLabel="Email Super Administrateur"
            onSuccess={() =>
              navigate(SUPER_ADMIN_ROUTES.approvals, { replace: true })
            }
          />
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-beige/70 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour au site public CARNET</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
