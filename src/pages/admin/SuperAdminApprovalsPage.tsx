import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Ban,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  Loader2,
  MailCheck,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  XCircle,
} from "lucide-react";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { CreateAccountPanel } from "../../components/admin/CreateAccountPanel";
import { SuperAdminTabs } from "../../components/admin/SuperAdminTabs";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../../lib/routes";
import {
  deleteAdminProfileBySuperAdmin,
  listAllAdminProfiles,
  updateAdminRoleBySuperAdmin,
  updateAdminStatusBySuperAdmin,
} from "../../services/adminAuthService";
import type { AdminAccountStatus, AdminProfileDTO } from "../../types";

type TabFilter = "pending" | "approved" | "blocked" | "all";

export function SuperAdminApprovalsPage(): JSX.Element {
  const { adminProfile } = useAuth();
  const [profiles, setProfiles] = useState<AdminProfileDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<TabFilter>("pending");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const [profileToDelete, setProfileToDelete] =
    useState<AdminProfileDTO | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadProfiles = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const list = await listAllAdminProfiles();
      setProfiles(list);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Impossible de charger les comptes administrateurs.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Super Administration & Habilitations — CARNET";
    void loadProfiles();
  }, [loadProfiles]);

  const counts = useMemo(() => {
    return {
      pending: profiles.filter((p) => p.status === "pending").length,
      approved: profiles.filter((p) => p.status === "approved").length,
      superAdmins: profiles.filter(
        (p) => p.role === "super_admin" && p.status === "approved"
      ).length,
      blocked: profiles.filter(
        (p) => p.status === "rejected" || p.status === "suspended"
      ).length,
    };
  }, [profiles]);

  const filteredProfiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (activeTab === "pending" && p.status !== "pending") return false;
      if (activeTab === "approved" && p.status !== "approved") return false;
      if (
        activeTab === "blocked" &&
        p.status !== "rejected" &&
        p.status !== "suspended"
      ) {
        return false;
      }
      if (!q) return true;
      return (
        p.email.toLowerCase().includes(q) ||
        p.fullName.toLowerCase().includes(q)
      );
    });
  }, [profiles, activeTab, search]);

  const handleStatusChange = async (
    target: AdminProfileDTO,
    nextStatus: AdminAccountStatus
  ): Promise<void> => {
    if (!adminProfile) return;
    setBusyId(target.id);
    setFeedback(null);

    try {
      const updated = await updateAdminStatusBySuperAdmin(
        target.id,
        nextStatus,
        adminProfile.id
      );
      setProfiles((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );

      const actionLabel =
        nextStatus === "approved"
          ? "approuvé"
          : nextStatus === "rejected"
            ? "refusé"
            : "suspendu";
      setFeedback({
        type: "success",
        text: `Le compte « ${updated.email} » a été ${actionLabel} avec succès.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Impossible de modifier ce statut.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleRole = async (target: AdminProfileDTO): Promise<void> => {
    if (!adminProfile) return;
    const nextRole = target.role === "super_admin" ? "admin" : "super_admin";
    setBusyId(target.id);
    setFeedback(null);

    try {
      const updated = await updateAdminRoleBySuperAdmin(
        target.id,
        nextRole,
        adminProfile.id
      );
      setProfiles((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      setFeedback({
        type: "success",
        text:
          nextRole === "super_admin"
            ? `${updated.email} dispose désormais du rôle Super Administrateur.`
            : `${updated.email} est repassé au rôle Administrateur standard.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error ? err.message : "Modification de rôle refusée.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!profileToDelete || !adminProfile) return;
    setBusyId(profileToDelete.id);
    try {
      await deleteAdminProfileBySuperAdmin(
        profileToDelete.id,
        adminProfile.id,
        profileToDelete.email
      );
      setProfiles((prev) => prev.filter((p) => p.id !== profileToDelete.id));
      setFeedback({
        type: "success",
        text: `Le dossier « ${profileToDelete.email} » a été supprimé.`,
      });
      setProfileToDelete(null);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Impossible de supprimer ce compte.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const copyPath = async (path: string): Promise<void> => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopiedPath(path);
      window.setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      // Ignorer
    }
  };

  const renderStatusBadge = (status: AdminAccountStatus): JSX.Element => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
            <CheckCircle2 className="h-3 w-3" />
            Approuvé
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
            <Clock className="h-3 w-3" />
            En attente Super Admin
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-800">
            <XCircle className="h-3 w-3" />
            Refusé
          </span>
        );
      case "suspended":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-0.5 text-[11px] font-semibold text-stone-800">
            <Ban className="h-3 w-3" />
            Suspendu
          </span>
        );
    }
  };

  return (
    <div className="space-y-8">
      {/* En-tête Super Admin */}
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-900">
          <ShieldCheck className="h-3.5 w-3.5" />
          <span>Espace Super Administrateur</span>
        </div>
        <h1 className="mt-3 font-serif text-3xl text-noir sm:text-4xl">
          Validation des comptes &amp; Sécurité d&apos;accès
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-marron/80">
          Approuvez ou refusez les nouvelles demandes de création de compte
          administrateur après vérification de leur code email, et gérez les
          habilitations actives.
        </p>
      </div>

      <SuperAdminTabs />

      {adminProfile && (
        <CreateAccountPanel
          superAdminId={adminProfile.id}
          onCreated={() => void loadProfiles()}
        />
      )}

      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-beige bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-marron/75">
              Demandes en attente
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-800">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-noir">
            {counts.pending}
          </p>
        </div>

        <div className="rounded-xl border border-beige bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-marron/75">
              Admins approuvés
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-noir">
            {counts.approved}
          </p>
        </div>

        <div className="rounded-xl border border-beige bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-marron/75">
              Super Administrateurs
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-terracotta/10 text-terracotta">
              <ShieldCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-noir">
            {counts.superAdmins}
          </p>
        </div>

        <div className="rounded-xl border border-beige bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-marron/75">
              Refusés / Suspendus
            </span>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-700">
              <Ban className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-serif text-4xl font-semibold text-noir">
            {counts.blocked}
          </p>
        </div>
      </div>

      {/* Rappel des chemins d'accès sécurisés (obscurcis) */}
      <div className="rounded-xl border border-beige bg-noir p-6 text-creme shadow-card">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-400">
          <KeyRound className="h-4 w-4" />
          <span>Chemins d&apos;accès privés sécurisés (Anti-scan)</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-beige/80">
          Les adresses prévisibles (<code>/admin</code>, <code>/login</code>,{" "}
          <code>/superadmin</code>) sont désactivées et renvoient une page 404.
          Partagez uniquement ces liens privés avec vos collaborateurs :
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {[
            { label: "Connexion Admin", path: ADMIN_ROUTES.login },
            { label: "Inscription Admin", path: ADMIN_ROUTES.register },
            { label: "Portail Super Admin (lien privé)", path: SUPER_ADMIN_ROUTES.login },
          ].map((item) => (
            <div
              key={item.path}
              className="flex items-center justify-between gap-2 rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5"
            >
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.14em] text-beige/60">
                  {item.label}
                </p>
                <p className="truncate font-mono text-xs text-white">
                  {item.path}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void copyPath(item.path)}
                className="inline-flex shrink-0 items-center gap-1 rounded border border-white/20 px-2.5 py-1 text-[11px] text-beige hover:bg-white/10"
              >
                {copiedPath === item.path ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Onglets & Recherche */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-beige bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">
          {(
            [
              {
                key: "pending",
                label: `En attente (${counts.pending})`,
              },
              {
                key: "approved",
                label: `Approuvés (${counts.approved})`,
              },
              {
                key: "blocked",
                label: `Refusés / Suspendus (${counts.blocked})`,
              },
              {
                key: "all",
                label: `Tous (${profiles.length})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                activeTab === tab.key
                  ? "bg-noir text-creme"
                  : "border border-beige bg-creme/40 text-marron hover:border-marron"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-marron/50" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher nom ou email..."
            className="w-full rounded-lg border border-beige bg-creme/40 py-2 pl-10 pr-4 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Liste des comptes */}
      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-beige bg-white py-16">
          <Loader2 className="h-6 w-6 animate-spin text-terracotta" />
        </div>
      ) : filteredProfiles.length === 0 ? (
        <div className="rounded-xl border border-beige bg-white p-12 text-center shadow-card">
          <p className="font-serif text-2xl text-noir">
            Aucun compte dans cette catégorie
          </p>
          <p className="mt-2 text-sm text-marron/75">
            Aucune demande ne correspond au filtre sélectionné.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-beige bg-white shadow-card">
          <div className="divide-y divide-beige/80">
            {filteredProfiles.map((item) => {
              const isSelf = item.id === adminProfile?.id;
              const isBusy = busyId === item.id;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 p-5 transition-colors hover:bg-creme/30 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-xl font-semibold text-noir">
                        {item.fullName || "Administrateur sans nom"}
                      </span>

                      {isSelf && (
                        <span className="rounded-full bg-noir px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-creme">
                          Vous
                        </span>
                      )}

                      {item.role === "super_admin" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                          <ShieldCheck className="h-3 w-3" />
                          Super Admin
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-beige/70 px-2.5 py-0.5 text-[11px] font-medium text-marron">
                          <Shield className="h-3 w-3" />
                          Admin
                        </span>
                      )}

                      {renderStatusBadge(item.status)}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-marron/80">
                      <span className="font-mono text-noir">{item.email}</span>
                      <span>•</span>
                      {item.emailVerified ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-800">
                          <MailCheck className="h-3.5 w-3.5" />
                          Email confirmé par code
                        </span>
                      ) : (
                        <span className="text-amber-700">
                          Code email non validé
                        </span>
                      )}
                      <span>•</span>
                      <span>
                        Demande du{" "}
                        {new Date(item.createdAt).toLocaleDateString("fr-FR", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>

                  {/* Boutons d'action Super Admin */}
                  <div className="flex flex-wrap items-center gap-2">
                    {item.status === "pending" && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy || !item.emailVerified}
                          title={
                            !item.emailVerified
                              ? "L'utilisateur doit d'abord valider son code reçu par email"
                              : "Approuver l'accès administrateur"
                          }
                          onClick={() =>
                            void handleStatusChange(item, "approved")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Check className="h-3.5 w-3.5" />
                          )}
                          <span>Approuver</span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleStatusChange(item, "rejected")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>Refuser</span>
                        </button>
                      </>
                    )}

                    {item.status === "approved" && !isSelf && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleRole(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-beige bg-creme/50 px-3.5 py-2 text-xs font-semibold text-noir hover:border-marron"
                        >
                          <ShieldCheck className="h-3.5 w-3.5 text-terracotta" />
                          <span>
                            {item.role === "super_admin"
                              ? "Rétrograder Admin"
                              : "Nommer Super Admin"}
                          </span>
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            void handleStatusChange(item, "suspended")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-600 hover:text-white"
                        >
                          <Ban className="h-3.5 w-3.5" />
                          <span>Suspendre</span>
                        </button>
                      </>
                    )}

                    {(item.status === "rejected" ||
                      item.status === "suspended") && (
                      <>
                        <button
                          type="button"
                          disabled={isBusy || !item.emailVerified}
                          onClick={() =>
                            void handleStatusChange(item, "approved")
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Réactiver / Approuver</span>
                        </button>

                        {!isSelf && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setProfileToDelete(item)}
                            aria-label={`Supprimer ${item.email}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(profileToDelete)}
        title="Supprimer ce dossier administrateur ?"
        description={
          profileToDelete
            ? `Voulez-vous supprimer définitivement la fiche de « ${profileToDelete.email} » ?`
            : ""
        }
        isLoading={busyId === profileToDelete?.id}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setProfileToDelete(null)}
      />
    </div>
  );
}
