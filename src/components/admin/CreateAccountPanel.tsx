import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Info,
  Loader2,
  UserPlus,
} from "lucide-react";
import { createAdminAccountBySuperAdmin } from "../../services/adminAuthService";
import type { AdminRole } from "../../types";

interface CreateAccountPanelProps {
  superAdminId: string;
  onCreated: () => void;
}

const INPUT =
  "mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none";
const LABEL =
  "block text-xs font-semibold uppercase tracking-[0.12em] text-marron";

export function CreateAccountPanel({
  superAdminId,
  onCreated,
}: CreateAccountPanelProps): JSX.Element {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("admin");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    email: string;
    demoCode?: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);
    try {
      const result = await createAdminAccountBySuperAdmin({
        fullName,
        email,
        password,
        role,
        superAdminId,
      });
      if (!result.success) {
        setError(result.error ?? "Impossible de créer ce compte.");
        return;
      }
      setSuccess({
        email: result.email ?? email,
        demoCode: result.demoConfirmationCode,
      });
      setFullName("");
      setEmail("");
      setPassword("");
      setRole("admin");
      onCreated();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-beige bg-white p-5 shadow-card sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-noir">
            Créer un compte administrateur
          </h2>
          <p className="mt-1 text-xs text-marron/75">
            Un code de confirmation est envoyé à l&apos;email saisi. Après
            confirmation, le compte reste « en attente » : vous devez
            l&apos;approuver ci-dessous avant que la personne puisse se
            connecter.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-noir px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-creme hover:bg-marron"
        >
          <UserPlus className="h-4 w-4" />
          <span>{open ? "Fermer" : "Nouveau compte"}</span>
        </button>
      </div>

      {open && (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="mt-5 grid grid-cols-1 gap-5 border-t border-beige pt-5 sm:grid-cols-2"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900 sm:col-span-2"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900 sm:col-span-2"
            >
              <p className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>
                  Compte créé pour <strong>{success.email}</strong>. Un code de
                  confirmation a été envoyé à cette adresse.
                </span>
              </p>
              {success.demoCode && (
                <p className="flex items-start gap-2.5 text-xs text-amber-950">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    Aucun service d&apos;envoi d&apos;emails configuré (aperçu
                    local) — code simulé :{" "}
                    <code className="rounded bg-white px-2 py-0.5 font-mono font-bold tracking-widest text-terracotta">
                      {success.demoCode}
                    </code>
                  </span>
                </p>
              )}
            </div>
          )}

          <div>
            <label htmlFor="ca-name" className={LABEL}>
              Nom complet *
            </label>
            <input
              id="ca-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={INPUT}
              placeholder="Ex. : Miora Rakoto"
            />
          </div>
          <div>
            <label htmlFor="ca-email" className={LABEL}>
              Email réel *
            </label>
            <input
              id="ca-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT}
              placeholder="prenom.nom@domaine.com"
            />
          </div>
          <div>
            <label htmlFor="ca-password" className={LABEL}>
              Mot de passe provisoire *
            </label>
            <input
              id="ca-password"
              type="text"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={INPUT}
              placeholder="8 car. min., majuscule, minuscule, chiffre"
              autoComplete="off"
            />
          </div>
          <div>
            <label htmlFor="ca-role" className={LABEL}>
              Rôle
            </label>
            <select
              id="ca-role"
              value={role}
              onChange={(e) => setRole(e.target.value as AdminRole)}
              className={INPUT}
            >
              <option value="admin">Administrateur (catalogue)</option>
              <option value="super_admin">Super Administrateur</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-terracotta px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-terracotta-dark disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{submitting ? "Création..." : "Créer le compte"}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
