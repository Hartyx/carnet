import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Info, Lock, UserPlus } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { LoginMethods } from "../../components/admin/LoginMethods";
import { ADMIN_ROUTES } from "../../lib/routes";

export function AdminLoginPage(): JSX.Element {
  const { adminProfile, loading: authLoading, isDemoMode } = useAuth();
  const navigate = useNavigate();

  if (!authLoading && adminProfile && adminProfile.status === "approved") {
    return <Navigate to={ADMIN_ROUTES.dashboard} replace />;
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-creme px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <img
              src="/images/logo-carnet.png"
              alt="CARNET — Art & Peinture"
              className="mx-auto h-20 w-auto object-contain"
            />
          </Link>
          <p className="mt-3 text-xs uppercase tracking-[0.22em] text-terracotta">
            Accès Administration Sécurisé
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-beige bg-white p-8 shadow-editorial sm:p-10">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-creme text-terracotta">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-serif text-2xl text-noir">Connexion Admin</h1>
              <p className="text-xs text-marron/75">
                Authentification vérifiée et approuvée
              </p>
            </div>
          </div>

          {isDemoMode && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div className="space-y-1">
                <p className="font-semibold">
                  Mode aperçu local (avant liaison Supabase .env)
                </p>
                <p>
                  • Admin approuvé :{" "}
                  <code className="font-mono font-semibold">
                    admin@carnet-madagascar.com
                  </code>{" "}
                  /{" "}
                  <code className="font-mono font-semibold">
                    CarnetAdmin2026!
                  </code>
                </p>
                <p>
                  • Super Admin :{" "}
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
            requireSuperAdmin={false}
            submitLabel="Se connecter à l'espace"
            emailLabel="Adresse email vérifiée"
            onSuccess={() => navigate(ADMIN_ROUTES.dashboard, { replace: true })}
          />

          <div className="mt-7 border-t border-beige pt-5 text-center">
            <p className="text-xs text-marron/75">
              Nouveau membre de l&apos;équipe CARNET ?
            </p>
            <Link
              to={ADMIN_ROUTES.register}
              className="mt-2 inline-flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-noir hover:text-terracotta"
            >
              <UserPlus className="h-3.5 w-3.5 text-terracotta" />
              <span>Demander la création d&apos;un compte</span>
            </Link>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-marron/75 transition-colors hover:text-noir"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour au site public CARNET</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
