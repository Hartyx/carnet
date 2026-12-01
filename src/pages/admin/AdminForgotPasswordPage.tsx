import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Info,
  KeyRound,
  Loader2,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { OtpCodeInput } from "../../components/admin/OtpCodeInput";
import { ADMIN_ROUTES } from "../../lib/routes";
import {
  confirmPasswordResetWithOtp,
  initiatePasswordResetCode,
} from "../../services/adminAuthService";

type ResetStep = "request" | "verify" | "done";

export function AdminForgotPasswordPage(): JSX.Element {
  const [step, setStep] = useState<ResetStep>("request");

  const [email, setEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Réinitialisation du mot de passe — CARNET";
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleRequestCode = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);
    setSubmitting(true);

    try {
      const result = await initiatePasswordResetCode(email);
      if (!result.success) {
        setErrorMessage(
          result.error ??
            "Impossible d'envoyer le code de réinitialisation à cette adresse."
        );
        return;
      }

      if (result.normalizedEmail) {
        setEmail(result.normalizedEmail);
      }
      setDemoCodeHint(result.demoRecoveryCode ?? null);
      setOtpCode("");
      setCooldown(60);
      setStep("verify");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async (): Promise<void> => {
    if (cooldown > 0 || submitting) return;
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const result = await initiatePasswordResetCode(email);
      if (!result.success) {
        setErrorMessage(result.error ?? "Impossible de renvoyer le code.");
        return;
      }
      if (result.demoRecoveryCode) {
        setDemoCodeHint(result.demoRecoveryCode);
      }
      setCooldown(60);
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmReset = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);

    if (newPassword !== confirmPassword) {
      setErrorMessage("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await confirmPasswordResetWithOtp({
        email,
        code: otpCode,
        newPassword,
      });

      if (!result.success) {
        setErrorMessage(
          result.error ?? "Code invalide ou impossible de changer le mot de passe."
        );
        return;
      }

      setStep("done");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-creme px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg">
        <div className="text-center">
          <Link to="/" className="inline-block">
            <img
              src="/images/logo-carnet.png"
              alt="CARNET — Art & Peinture"
              className="mx-auto h-20 w-auto object-contain"
            />
          </Link>
          <p className="mt-3 text-xs uppercase tracking-[0.22em] text-terracotta">
            Sécurité du compte Administrateur
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-beige bg-white p-8 shadow-editorial sm:p-10">
          {/* ÉTAPE 1 : SAISIE DE L'EMAIL EXISTANT */}
          {step === "request" && (
            <>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-creme text-terracotta">
                  <KeyRound className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl text-noir">
                    Mot de passe oublié
                  </h1>
                  <p className="text-xs text-marron/75">
                    Recevez un code de confirmation par email
                  </p>
                </div>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form
                onSubmit={(e) => void handleRequestCode(e)}
                className="space-y-5"
              >
                <div>
                  <label
                    htmlFor="resetEmail"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
                  >
                    Email de votre compte administrateur *
                  </label>
                  <input
                    id="resetEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="votre.nom@domaine.com"
                    className="mt-2 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                  />
                  <p className="mt-1.5 text-[11px] text-marron/70">
                    L&apos;adresse doit correspondre à un compte administrateur
                    réel et déjà vérifié.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting
                      ? "Vérification & envoi du code..."
                      : "Envoyer le code de confirmation"}
                  </span>
                </button>
              </form>
            </>
          )}

          {/* ÉTAPE 2 : CODE OTP + NOUVEAU MOT DE PASSE */}
          {step === "verify" && (
            <>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-creme text-terracotta">
                  <MailCheck className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl text-noir">
                    Nouveau mot de passe
                  </h1>
                  <p className="text-xs text-marron/75">
                    Code envoyé à <strong className="text-noir">{email}</strong>
                  </p>
                </div>
              </div>

              {demoCodeHint && (
                <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <p className="font-semibold">
                      Aucun service d&apos;envoi d&apos;emails configuré (aperçu local) :
                    </p>
                    <p className="mt-1">
                      Votre code de réinitialisation simulé est :{" "}
                      <code className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold tracking-widest text-terracotta">
                        {demoCodeHint}
                      </code>
                    </p>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form
                onSubmit={(e) => void handleConfirmReset(e)}
                className="space-y-5"
              >
                <div>
                  <label className="mb-3 block text-center text-xs font-semibold uppercase tracking-[0.12em] text-marron">
                    Code de confirmation reçu par email *
                  </label>
                  <OtpCodeInput
                    value={otpCode}
                    onChange={setOtpCode}
                    length={6}
                    disabled={submitting}
                  />
                </div>

                <div>
                  <label
                    htmlFor="newPassword"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
                  >
                    Nouveau mot de passe *
                  </label>
                  <input
                    id="newPassword"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 caractères, majuscule et chiffre"
                    className="mt-1.5 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirmNewPassword"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
                  >
                    Confirmer le nouveau mot de passe *
                  </label>
                  <input
                    id="confirmNewPassword"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Répéter le nouveau mot de passe"
                    className="mt-1.5 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || otpCode.length < 6}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark disabled:opacity-50"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting
                      ? "Mise à jour en cours..."
                      : "Réinitialiser mon mot de passe"}
                  </span>
                </button>

                <div className="flex items-center justify-between border-t border-beige pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("request");
                      setErrorMessage(null);
                    }}
                    className="text-marron/75 hover:text-noir"
                  >
                    ← Changer d&apos;email
                  </button>

                  <button
                    type="button"
                    disabled={cooldown > 0 || submitting}
                    onClick={() => void handleResend()}
                    className="inline-flex items-center gap-1.5 font-medium text-terracotta hover:text-noir disabled:opacity-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>
                      {cooldown > 0
                        ? `Renvoyer (${cooldown}s)`
                        : "Renvoyer le code"}
                    </span>
                  </button>
                </div>
              </form>
            </>
          )}

          {/* ÉTAPE 3 : SUCCÈS */}
          {step === "done" && (
            <div className="py-2 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-5 font-serif text-3xl text-noir">
                Mot de passe réinitialisé
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-marron/85">
                Votre nouveau mot de passe a bien été enregistré pour le compte{" "}
                <strong>{email}</strong>.
              </p>

              <Link
                to={ADMIN_ROUTES.login}
                className="mt-7 inline-flex w-full items-center justify-center rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark"
              >
                Se connecter avec mon nouveau mot de passe
              </Link>
            </div>
          )}

          {step !== "done" && (
            <div className="mt-7 border-t border-beige pt-5 text-center">
              <Link
                to={ADMIN_ROUTES.login}
                className="text-xs font-semibold text-marron hover:text-noir"
              >
                ← Retour à la connexion administrateur
              </Link>
            </div>
          )}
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
