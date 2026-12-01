import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  Clock,
  Info,
  KeyRound,
  Loader2,
  Mail,
  MailCheck,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { ADMIN_ROUTES } from "../../lib/routes";
import {
  consumeAuthNotice,
  isGoogleLoginAvailable,
  requestLoginCode,
  startGoogleSignIn,
  verifyLoginCode,
  type SignInOutcome,
} from "../../services/adminAuthService";
import { OtpCodeInput } from "./OtpCodeInput";

interface LoginMethodsProps {
  requireSuperAdmin: boolean;
  onSuccess: () => void;
  submitLabel: string;
  emailLabel?: string;
}

type Method = "password" | "code";

const INPUT_CLASS =
  "mt-2 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir placeholder:text-marron/45 focus:border-terracotta focus:bg-white focus:outline-none";
const LABEL_CLASS =
  "block text-xs font-semibold uppercase tracking-[0.12em] text-marron";

function GoogleIcon(): JSX.Element {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.9c2.3-2.1 3.5-5.2 3.5-8.9z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1.1.7-2.5 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.4a12 12 0 0 0 0 10.8l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"
      />
    </svg>
  );
}

export function LoginMethods({
  requireSuperAdmin,
  onSuccess,
  submitLabel,
  emailLabel = "Adresse email",
}: LoginMethodsProps): JSX.Element {
  const { signIn, applySignedInProfile, isDemoMode } = useAuth();

  const [method, setMethod] = useState<Method>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  useEffect(() => {
    const notice = consumeAuthNotice();
    if (notice) setError(notice);
  }, []);

  const resetFeedback = (): void => {
    setError(null);
    setPending(false);
    setNeedsConfirm(false);
  };

  const handleOutcome = (outcome: SignInOutcome): void => {
    if (outcome.pendingApproval) {
      setPending(true);
      setError(outcome.error ?? null);
      return;
    }
    if (outcome.needsEmailConfirmation) setNeedsConfirm(true);
    if (outcome.error) {
      setError(outcome.error);
      return;
    }
    if (outcome.profile) {
      applySignedInProfile(outcome.profile);
      onSuccess();
    }
  };

  const handlePassword = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    resetFeedback();
    setSubmitting(true);
    try {
      const outcome = await signIn(email, password, requireSuperAdmin);
      if (outcome.profile) {
        onSuccess();
        return;
      }
      handleOutcome(outcome);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendCode = async (e?: FormEvent<HTMLFormElement>): Promise<void> => {
    e?.preventDefault();
    resetFeedback();
    setSubmitting(true);
    try {
      const result = await requestLoginCode(email);
      if (!result.success) {
        setError(result.error ?? "Impossible d'envoyer le code.");
        return;
      }
      if (result.normalizedEmail) setEmail(result.normalizedEmail);
      setDemoCode(result.demoCode ?? null);
      setOtp("");
      setCodeSent(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyCode = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    resetFeedback();
    setSubmitting(true);
    try {
      const outcome = await verifyLoginCode(email, otp, requireSuperAdmin);
      handleOutcome(outcome);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogle = async (): Promise<void> => {
    resetFeedback();
    setSubmitting(true);
    const result = await startGoogleSignIn(requireSuperAdmin);
    if (result.error) {
      setError(result.error);
      setSubmitting(false);
    }
    // Sinon : redirection vers Google
  };

  const googleAvailable = isGoogleLoginAvailable();

  return (
    <div>
      {/* Choix de la méthode */}
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-lg bg-creme/70 p-1">
        {(
          [
            { key: "password", label: "Mot de passe", icon: KeyRound },
            { key: "code", label: "Code par email", icon: Mail },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setMethod(tab.key);
                resetFeedback();
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                method === tab.key
                  ? "bg-white text-noir shadow-sm"
                  : "text-marron/70 hover:text-noir"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {pending && error ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950"
        >
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <p className="font-semibold">
              En attente d&apos;approbation du Super Administrateur
            </p>
            <p className="mt-1 text-xs leading-relaxed text-amber-900/90">
              {error}
            </p>
          </div>
        </div>
      ) : (
        error && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
            <div>
              <span>{error}</span>
              {needsConfirm && (
                <Link
                  to={`${ADMIN_ROUTES.register}?confirmer=1&email=${encodeURIComponent(email)}`}
                  className="mt-2 block text-xs font-semibold underline"
                >
                  Saisir mon code de confirmation email
                </Link>
              )}
            </div>
          </div>
        )
      )}

      {method === "password" && (
        <form onSubmit={(e) => void handlePassword(e)} className="space-y-5">
          <div>
            <label htmlFor="login-email" className={LABEL_CLASS}>
              {emailLabel}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.nom@domaine.com"
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="login-password" className={LABEL_CLASS}>
                Mot de passe
              </label>
              <Link
                to={ADMIN_ROUTES.forgotPassword}
                className="inline-flex items-center gap-1 text-xs font-medium text-terracotta hover:text-noir"
              >
                <KeyRound className="h-3 w-3" />
                <span>Mot de passe oublié ?</span>
              </Link>
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className={INPUT_CLASS}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? "Vérification..." : submitLabel}</span>
          </button>
        </form>
      )}

      {method === "code" && !codeSent && (
        <form onSubmit={(e) => void handleSendCode(e)} className="space-y-5">
          <div>
            <label htmlFor="code-email" className={LABEL_CLASS}>
              {emailLabel}
            </label>
            <input
              id="code-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="votre.nom@domaine.com"
              className={INPUT_CLASS}
            />
            <p className="mt-1.5 text-[11px] text-marron/65">
              Un code à 6 chiffres sera envoyé à cette adresse email.
            </p>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? "Envoi..." : "Recevoir mon code"}</span>
          </button>
        </form>
      )}

      {method === "code" && codeSent && (
        <form onSubmit={(e) => void handleVerifyCode(e)} className="space-y-5">
          <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
            <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              Code envoyé à <strong>{email}</strong>. Saisissez-le ci-dessous.
            </span>
          </div>

          {demoCode && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
              <div>
                <p className="font-semibold">
                  Aucun service d&apos;envoi d&apos;emails configuré (aperçu local) :
                </p>
                <p className="mt-1">
                  code simulé{" "}
                  <code className="rounded bg-white px-2 py-0.5 font-mono text-sm font-bold tracking-widest text-terracotta">
                    {demoCode}
                  </code>
                </p>
              </div>
            </div>
          )}

          <OtpCodeInput value={otp} onChange={setOtp} disabled={submitting} />

          <button
            type="submit"
            disabled={submitting || otp.length < 6}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{submitting ? "Vérification..." : submitLabel}</span>
          </button>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => {
                setCodeSent(false);
                resetFeedback();
              }}
              className="text-marron/75 hover:text-noir"
            >
              Changer d&apos;adresse
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleSendCode()}
              className="font-medium text-terracotta hover:text-noir disabled:opacity-50"
            >
              Renvoyer le code
            </button>
          </div>
        </form>
      )}

      {/* Google */}
      <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.16em] text-marron/50">
        <span className="h-px flex-1 bg-beige" />
        <span>ou</span>
        <span className="h-px flex-1 bg-beige" />
      </div>

      <button
        type="button"
        onClick={() => void handleGoogle()}
        disabled={submitting || !googleAvailable}
        title={
          googleAvailable
            ? "Se connecter avec Google"
            : "Disponible une fois Supabase relié (voir README)"
        }
        className="flex w-full items-center justify-center gap-3 rounded-lg border border-beige bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-noir transition-colors hover:bg-creme disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleIcon />
        <span>Continuer avec Google</span>
      </button>
      {!googleAvailable && isDemoMode && (
        <p className="mt-2 text-center text-[11px] text-marron/60">
          Connexion Google disponible une fois Supabase relié.
        </p>
      )}
    </div>
  );
}
