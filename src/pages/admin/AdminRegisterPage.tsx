import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { OtpCodeInput } from "../../components/admin/OtpCodeInput";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../../lib/routes";
import {
  initiateAdminSignup,
  resendSignupConfirmationCode,
  verifyAdminSignupCode,
} from "../../services/adminAuthService";

type SignupStep = "form" | "otp" | "done";

export function AdminRegisterPage(): JSX.Element {
  const [searchParams] = useSearchParams();
  const confirmMode = searchParams.get("confirmer") === "1";
  const [step, setStep] = useState<SignupStep>(confirmMode ? "otp" : "form");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(
    confirmMode ? (searchParams.get("email") ?? "") : ""
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [otpCode, setOtpCode] = useState("");
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);
  const [autoApprovedSuperAdmin, setAutoApprovedSuperAdmin] = useState(false);
  const [preApproved, setPreApproved] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Création de compte administrateur — CARNET";
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleSubmitForm = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    if (password !== confirmPassword) {
      setErrorMessage("Les deux mots de passe ne correspondent pas.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await initiateAdminSignup({
        fullName,
        email,
        password,
      });

      if (!result.success) {
        setErrorMessage(
          result.error ?? "Impossible d'initier la création du compte."
        );
        return;
      }

      if (result.normalizedEmail) {
        setEmail(result.normalizedEmail);
      }
      setDemoCodeHint(result.demoConfirmationCode ?? null);
      setOtpCode("");
      setCooldown(60);
      setStep("otp");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (
    e: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);
    setSubmitting(true);

    try {
      const result = await verifyAdminSignupCode(email, otpCode);
      if (!result.success) {
        setErrorMessage(result.error ?? "Code de confirmation invalide.");
        return;
      }
      setAutoApprovedSuperAdmin(Boolean(result.autoApprovedSuperAdmin));
      setPreApproved(Boolean(result.preApproved));
      setStep("done");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async (): Promise<void> => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setErrorMessage(null);
    setInfoMessage(null);

    try {
      const result = await resendSignupConfirmationCode(email);
      if (!result.success) {
        setErrorMessage(
          result.error ?? "Impossible de renvoyer le code pour le moment."
        );
        return;
      }
      if (result.demoConfirmationCode) {
        setDemoCodeHint(result.demoConfirmationCode);
      }
      setCooldown(60);
      setInfoMessage("Un nouveau code de confirmation vient d'être envoyé.");
    } finally {
      setResending(false);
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
            Demande d&apos;accès Administrateur
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-beige bg-white p-8 shadow-editorial sm:p-10">
          {/* ÉTAPE 1 : FORMULAIRE */}
          {step === "form" && (
            <>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-creme text-terracotta">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl text-noir">
                    Créer un compte Admin
                  </h1>
                  <p className="text-xs text-marron/75">
                    Étape 1/2 — Vérification d&apos;email réel puis validation
                    Super Admin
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
                onSubmit={(e) => void handleSubmitForm(e)}
                className="space-y-4"
              >
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
                  >
                    Nom complet *
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex. : Tahinaandriana"
                    className="mt-1.5 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="regEmail"
                    className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
                  >
                    Adresse email réelle et existante *
                  </label>
                  <input
                    id="regEmail"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="prenom.nom@domaine.com"
                    className="mt-1.5 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                  />
                  <p className="mt-1 text-[11px] text-marron/65">
                    Le domaine email est vérifié et un code de confirmation vous
                    sera envoyé immédiatement.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="regPassword"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
                    >
                      Mot de passe *
                    </label>
                    <input
                      id="regPassword"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 car., Maj, chiffre"
                      className="mt-1.5 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="regConfirm"
                      className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
                    >
                      Confirmer *
                    </label>
                    <input
                      id="regConfirm"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Répéter le mot de passe"
                      className="mt-1.5 block w-full rounded-lg border border-beige bg-creme/40 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <p className="text-[11px] text-marron/70">
                  Exigences de sécurité : au moins 8 caractères comprenant une
                  majuscule, une minuscule et un chiffre.
                </p>

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting
                      ? "Vérification de l'email & envoi du code..."
                      : "Recevoir mon code par email"}
                  </span>
                </button>
              </form>
            </>
          )}

          {/* ÉTAPE 2 : SAISIE DU CODE OTP EMAIL */}
          {step === "otp" && (
            <>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-creme text-terracotta">
                  <MailCheck className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="font-serif text-2xl text-noir">
                    Code de confirmation Email
                  </h1>
                  <p className="text-xs text-marron/75">
                    Étape 2/2 — Code envoyé à{" "}
                    <strong className="text-noir">{email}</strong>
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
                      Votre code email simulé est :{" "}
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

              {infoMessage && (
                <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <span>{infoMessage}</span>
                </div>
              )}

              <form
                onSubmit={(e) => void handleVerifyOtp(e)}
                className="space-y-6"
              >
                <div>
                  <p className="mb-4 text-center text-xs leading-relaxed text-marron/80">
                    Saisissez le code à 6 chiffres reçu dans votre boîte de
                    réception ou cliquer le lien "confirm email" pour confirmer que cette adresse email existe et
                    vous appartient.
                  </p>
                  <OtpCodeInput
                    value={otpCode}
                    onChange={setOtpCode}
                    length={6}
                    disabled={submitting}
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
                      ? "Validation du code..."
                      : "Valider mon code de confirmation"}
                  </span>
                </button>

                <div className="flex items-center justify-between border-t border-beige pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStep("form");
                      setErrorMessage(null);
                    }}
                    className="text-marron/75 hover:text-noir"
                  >
                    ← Modifier l&apos;email
                  </button>

                  <button
                    type="button"
                    disabled={cooldown > 0 || resending}
                    onClick={() => void handleResendCode()}
                    className="inline-flex items-center gap-1.5 font-medium text-terracotta hover:text-noir disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${resending ? "animate-spin" : ""}`}
                    />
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

          {/* ÉTAPE 3 : ATTENTE D'APPROBATION DU SUPER ADMIN */}
          {step === "done" && (
            <div className="py-2 text-center">
              {preApproved ? (
                <>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h2 className="mt-5 font-serif text-3xl text-noir">
                    Compte activé
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-marron/85">
                    Votre adresse email <strong>{email}</strong> est confirmée.
                    Votre compte avait déjà été approuvé par le Super
                    Administrateur : vous pouvez vous connecter dès maintenant.
                  </p>
                </>
              ) : autoApprovedSuperAdmin ? (
                <>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                    <ShieldCheck className="h-7 w-7" />
                  </div>
                  <h2 className="mt-5 font-serif text-3xl text-noir">
                    Compte Super Administrateur activé
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-marron/85">
                    Votre adresse email <strong>{email}</strong> est confirmée.
                    Étant le tout premier compte vérifié de la plateforme, vous
                    disposez automatiquement du rôle{" "}
                    <strong>Super Administrateur</strong>.
                  </p>
                </>
              ) : (
                <>
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                    <Clock className="h-7 w-7" />
                  </div>
                  <h2 className="mt-5 font-serif text-3xl text-noir">
                    Demande en attente d&apos;approbation
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-marron/85">
                    Votre adresse email <strong>{email}</strong> a bien été
                    confirmée par code. Votre demande d&apos;accès est désormais{" "}
                    <strong>
                      en attente de validation par le Super Administrateur
                    </strong>
                    .
                  </p>
                  <div className="mt-5 rounded-xl border border-beige bg-creme/60 p-4 text-left text-xs leading-relaxed text-marron">
                    <p className="font-semibold text-noir">
                      Prochaine étape :
                    </p>
                    <p className="mt-1">
                      Tant que le Super Administrateur n&apos;a pas approuvé
                      votre compte depuis sa page d&apos;habilitations, aucune
                      connexion à l&apos;administration n&apos;est autorisée.
                    </p>
                  </div>
                </>
              )}

              <Link
                to={
                  autoApprovedSuperAdmin
                    ? SUPER_ADMIN_ROUTES.login
                    : ADMIN_ROUTES.login
                }
                className="mt-7 inline-flex w-full items-center justify-center rounded-lg bg-noir px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-creme transition-colors hover:bg-marron"
              >
                Aller à la page de connexion
              </Link>
            </div>
          )}

          {step !== "done" && (
            <div className="mt-7 border-t border-beige pt-5 text-center">
              <Link
                to={ADMIN_ROUTES.login}
                className="text-xs font-semibold text-marron hover:text-noir"
              >
                Déjà inscrit et approuvé ? Se connecter →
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
