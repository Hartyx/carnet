import {
  validateExistingEmail,
  validateStrongPassword,
} from "../lib/emailValidator";
import { createClient } from "@supabase/supabase-js";
import { ADMIN_ROUTES, SUPER_ADMIN_ROUTES } from "../lib/routes";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { logActivity, setCurrentActor } from "./activityService";
import { sendCodeByEmail, type CodePurpose } from "./mailService";
import type {
  AdminAccountStatus,
  AdminProfileDTO,
  AdminRole,
} from "../types";

// =============================================================================
// Stockage Démo Local (utilisé uniquement tant que Supabase n'est pas relié)
// =============================================================================

interface LocalStoredAdmin extends AdminProfileDTO {
  password: string;
}

interface LocalOtpRecord {
  email: string;
  code: string;
  purpose: "signup" | "recovery" | "login";
  expiresAt: number;
}

const LS_ADMIN_ACCOUNTS_KEY = "carnet_admin_accounts_v2";
const LS_OTP_CODES_KEY = "carnet_admin_otps_v2";
const SESSION_ADMIN_ID_KEY = "carnet_active_admin_id_v2";

const INITIAL_LOCAL_ADMINS: LocalStoredAdmin[] = [
  {
    id: "adm-super-01",
    email: "superadmin@carnet-madagascar.com",
    fullName: "Direction Générale CARNET",
    role: "super_admin",
    status: "approved",
    emailVerified: true,
    approvedAt: "2026-11-25T08:00:00.000Z",
    createdAt: "2026-11-25T08:00:00.000Z",
    updatedAt: "2026-11-25T08:00:00.000Z",
    password: "CarnetSuper2026!",
  },
  {
    id: "adm-staff-01",
    email: "admin@carnet-madagascar.com",
    fullName: "Responsable Catalogue CARNET",
    role: "admin",
    status: "approved",
    emailVerified: true,
    approvedAt: "2026-11-26T09:00:00.000Z",
    createdAt: "2026-11-26T09:00:00.000Z",
    updatedAt: "2026-11-26T09:00:00.000Z",
    password: "CarnetAdmin2026!",
  },
  {
    id: "adm-pending-01",
    email: "atelier.tana@carnet-madagascar.com",
    fullName: "Miora Rakoto (Atelier Antananarivo)",
    role: "admin",
    status: "pending",
    emailVerified: true,
    approvedAt: null,
    createdAt: "2026-11-29T07:30:00.000Z",
    updatedAt: "2026-11-29T07:30:00.000Z",
    password: "AtelierMiora2026!",
  },
];

function readLocalAdmins(): LocalStoredAdmin[] {
  try {
    const raw = localStorage.getItem(LS_ADMIN_ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(
        LS_ADMIN_ACCOUNTS_KEY,
        JSON.stringify(INITIAL_LOCAL_ADMINS)
      );
      return [...INITIAL_LOCAL_ADMINS];
    }
    return JSON.parse(raw) as LocalStoredAdmin[];
  } catch {
    return [...INITIAL_LOCAL_ADMINS];
  }
}

function writeLocalAdmins(list: LocalStoredAdmin[]): void {
  localStorage.setItem(LS_ADMIN_ACCOUNTS_KEY, JSON.stringify(list));
}

function readLocalOtps(): LocalOtpRecord[] {
  try {
    const raw = localStorage.getItem(LS_OTP_CODES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as LocalOtpRecord[];
  } catch {
    return [];
  }
}

function writeLocalOtps(list: LocalOtpRecord[]): void {
  localStorage.setItem(LS_OTP_CODES_KEY, JSON.stringify(list));
}

function generateSixDigitCode(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return String(num);
}

const ALREADY_USED_MESSAGE =
  "Cet email est déjà utilisé : un compte existe déjà avec cette adresse. Connectez-vous ou utilisez « Mot de passe oublié ».";

const SUPER_ADMIN_USE_PRIVATE_LINK =
  "Ce compte est un compte Super Administrateur : connectez-vous par votre lien d'accès privé Super Admin, puis utilisez « Passer en mode Admin ».";

const AUTH_NOTICE_KEY = "carnet_auth_notice";

/** Message à afficher sur la page de connexion après un retour (ex. Google) refusé. */
export function consumeAuthNotice(): string | null {
  try {
    const msg = sessionStorage.getItem(AUTH_NOTICE_KEY);
    if (msg) sessionStorage.removeItem(AUTH_NOTICE_KEY);
    return msg;
  } catch {
    return null;
  }
}

function setAuthNotice(msg: string): void {
  try {
    sessionStorage.setItem(AUTH_NOTICE_KEY, msg);
  } catch {
    // ignoré
  }
}

/**
 * Mode aperçu local : envoie le code à la VRAIE adresse email via EmailJS si configuré.
 * Sinon (aucun service d'envoi), renvoie le code pour l'afficher à l'écran (démo uniquement).
 */
async function deliverLocalCode(
  email: string,
  code: string,
  purpose: CodePurpose
): Promise<{ demoCode?: string; error?: string }> {
  const result = await sendCodeByEmail(email, code, purpose);
  if (result.sent) return {};
  if (result.error) return { error: result.error };
  return { demoCode: code };
}

function stripPassword(record: LocalStoredAdmin): AdminProfileDTO {
  return {
    id: record.id,
    email: record.email,
    fullName: record.fullName,
    role: record.role,
    status: record.status,
    emailVerified: record.emailVerified,
    approvedAt: record.approvedAt,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

// =============================================================================
// Mapper Supabase `admin_profiles` -> AdminProfileDTO
// =============================================================================

interface SupabaseAdminProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  status: string;
  email_verified: boolean;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapAdminProfileRow(row: SupabaseAdminProfileRow): AdminProfileDTO {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name ?? "",
    role: row.role === "super_admin" ? "super_admin" : "admin",
    status: (["pending", "approved", "rejected", "suspended"].includes(
      row.status
    )
      ? row.status
      : "pending") as AdminAccountStatus,
    emailVerified: Boolean(row.email_verified),
    approvedAt: row.approved_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function fetchCurrentAdminProfile(): Promise<AdminProfileDTO | null> {
  if (isSupabaseConfigured && supabase) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.user) return null;

    const { data, error } = await supabase
      .from("admin_profiles")
      .select(
        "id, email, full_name, role, status, email_verified, approved_at, created_at, updated_at"
      )
      .eq("id", session.user.id)
      .maybeSingle();

    if (error || !data) return null;
    const profile = mapAdminProfileRow(
      data as unknown as SupabaseAdminProfileRow
    );
    if (!profile.emailVerified || profile.status !== "approved") {
      setAuthNotice(
        !profile.emailVerified
          ? "Votre email n'est pas encore confirmé par code."
          : profile.status === "pending"
            ? "Votre compte est en attente d'approbation par le Super Administrateur."
            : "Votre accès administrateur n'est pas actif (refusé ou suspendu)."
      );
      await supabase.auth.signOut();
      return null;
    }
    return profile;
  }

  const activeId = sessionStorage.getItem(SESSION_ADMIN_ID_KEY);
  if (!activeId) return null;
  const found = readLocalAdmins().find((a) => a.id === activeId);
  if (!found || !found.emailVerified || found.status !== "approved") {
    sessionStorage.removeItem(SESSION_ADMIN_ID_KEY);
    return null;
  }
  return stripPassword(found);
}

// =============================================================================
// 1. Connexion Admin & Super Admin (avec vérification email + approbation)
// =============================================================================

export interface SignInOutcome {
  profile?: AdminProfileDTO;
  error?: string;
  pendingApproval?: boolean;
  needsEmailConfirmation?: boolean;
}

async function finalizeSupabaseSignIn(
  userId: string,
  requireSuperAdmin: boolean
): Promise<SignInOutcome> {
  if (!supabase) return { error: "Supabase n'est pas configuré." };

  const { data: profileRow } = await supabase
    .from("admin_profiles")
    .select(
      "id, email, full_name, role, status, email_verified, approved_at, created_at, updated_at"
    )
    .eq("id", userId)
    .maybeSingle();

  if (!profileRow) {
    await supabase.auth.signOut();
    return {
      error:
        "Profil administrateur introuvable. Assurez-vous d'avoir exécuté supabase/schema.sql.",
    };
  }

  const profile = mapAdminProfileRow(
    profileRow as unknown as SupabaseAdminProfileRow
  );

  if (!profile.emailVerified) {
    await supabase.auth.signOut();
    return {
      needsEmailConfirmation: true,
      error:
        "Votre adresse email n'a pas encore été confirmée via le code envoyé par email.",
    };
  }
  if (profile.status === "pending") {
    await supabase.auth.signOut();
    return {
      pendingApproval: true,
      error:
        "Votre compte est vérifié mais demeure en attente d'approbation par le Super Administrateur.",
    };
  }
  if (profile.status === "rejected") {
    await supabase.auth.signOut();
    return {
      error:
        "Votre demande d'accès administrateur a été refusée par le Super Administrateur.",
    };
  }
  if (profile.status === "suspended") {
    await supabase.auth.signOut();
    return {
      error:
        "Ce compte administrateur a été suspendu par le Super Administrateur.",
    };
  }
  if (requireSuperAdmin && profile.role !== "super_admin") {
    await supabase.auth.signOut();
    return {
      error:
        "Accès refusé : cet espace est strictement réservé au Super Administrateur.",
    };
  }

  if (!requireSuperAdmin && profile.role === "super_admin") {
    await supabase.auth.signOut();
    return { error: SUPER_ADMIN_USE_PRIVATE_LINK };
  }

  setCurrentActor(profile);
  await logActivity({
    action: "login",
    entityType: "auth",
    entityId: profile.id,
    entityLabel: profile.email,
    details: "Connexion par mot de passe ou code email",
    actor: profile,
  });
  return { profile };
}

export async function signInAdminAccount(
  rawEmail: string,
  password: string,
  requireSuperAdmin = false
): Promise<SignInOutcome> {
  const emailCheck = await validateExistingEmail(rawEmail);
  if (!emailCheck.valid) {
    return { error: emailCheck.error };
  }
  const email = emailCheck.normalizedEmail;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      if (
        error?.message.toLowerCase().includes("email not confirmed") ||
        error?.message.toLowerCase().includes("not confirmed")
      ) {
        return {
          needsEmailConfirmation: true,
          error:
            "Votre adresse email n'a pas encore été confirmée par code. Terminez d'abord la vérification email.",
        };
      }
      return { error: "Adresse email ou mot de passe incorrect." };
    }

    return finalizeSupabaseSignIn(data.user.id, requireSuperAdmin);
  }

  // Mode Démo Local
  const accounts = readLocalAdmins();
  const match = accounts.find((a) => a.email.toLowerCase() === email);
  if (!match || match.password !== password) {
    return { error: "Adresse email ou mot de passe incorrect." };
  }

  if (!match.emailVerified) {
    return {
      needsEmailConfirmation: true,
      error:
        "Votre adresse email n'a pas encore été confirmée via le code envoyé par email.",
    };
  }

  if (match.status === "pending") {
    return {
      pendingApproval: true,
      error:
        "Votre adresse email est vérifiée, mais votre compte est en attente d'approbation par le Super Administrateur.",
    };
  }

  if (match.status === "rejected") {
    return {
      error:
        "Votre demande d'accès administrateur a été refusée par le Super Administrateur.",
    };
  }

  if (match.status === "suspended") {
    return {
      error:
        "Ce compte administrateur a été suspendu par le Super Administrateur.",
    };
  }

  if (requireSuperAdmin && match.role !== "super_admin") {
    return {
      error:
        "Accès refusé : cet espace est strictement réservé au Super Administrateur.",
    };
  }

  if (!requireSuperAdmin && match.role === "super_admin") {
    return { error: SUPER_ADMIN_USE_PRIVATE_LINK };
  }

  sessionStorage.setItem(SESSION_ADMIN_ID_KEY, match.id);
  const localProfile = stripPassword(match);
  setCurrentActor(localProfile);
  await logActivity({
    action: "login",
    entityType: "auth",
    entityId: localProfile.id,
    entityLabel: localProfile.email,
    details: "Connexion par mot de passe",
    actor: localProfile,
  });
  return { profile: localProfile };
}

export async function signOutAdminAccount(): Promise<void> {
  await logActivity({
    action: "logout",
    entityType: "auth",
    entityLabel: "Déconnexion",
    details: "Déconnexion de l'espace administrateur",
  });
  setCurrentActor(null);
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  sessionStorage.removeItem(SESSION_ADMIN_ID_KEY);
}

// =============================================================================
// 2. Création de compte Admin + Code OTP Email + Mise en attente Super Admin
// =============================================================================

export interface SignupStepOneResult {
  success: boolean;
  normalizedEmail?: string;
  demoConfirmationCode?: string;
  error?: string;
}

export async function initiateAdminSignup(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<SignupStepOneResult> {
  const cleanName = input.fullName.trim();
  if (cleanName.length < 2) {
    return {
      success: false,
      error: "Veuillez renseigner votre nom complet (au moins 2 caractères).",
    };
  }

  const emailCheck = await validateExistingEmail(input.email);
  if (!emailCheck.valid) {
    return { success: false, error: emailCheck.error };
  }

  const pwdError = validateStrongPassword(input.password);
  if (pwdError) {
    return { success: false, error: pwdError };
  }

  const email = emailCheck.normalizedEmail;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: input.password,
      options: {
        data: {
          full_name: cleanName,
        },
      },
    });

    if (error) {
      if (error.message.toLowerCase().includes("already registered")) {
        return { success: false, error: ALREADY_USED_MESSAGE };
      }
      return { success: false, error: error.message };
    }

    // Supabase renvoie `identities: []` si l'email est déjà inscrit avec confirmation activée
    if (
      data.user &&
      Array.isArray(data.user.identities) &&
      data.user.identities.length === 0
    ) {
      return { success: false, error: ALREADY_USED_MESSAGE };
    }

    // Si une session a été ouverte automatiquement (au cas où Confirm Email serait désactivé), la fermer tant que non vérifié
    if (data.session) {
      await supabase.auth.signOut();
    }

    return {
      success: true,
      normalizedEmail: email,
    };
  }

  // Mode Démo Local
  const admins = readLocalAdmins();
  const existing = admins.find((a) => a.email.toLowerCase() === email);
  if (existing && existing.emailVerified) {
    return { success: false, error: ALREADY_USED_MESSAGE };
  }

  const now = new Date().toISOString();
  const newAdmin: LocalStoredAdmin = {
    id: existing?.id ?? `adm-${Date.now()}`,
    email,
    fullName: cleanName,
    role: "admin",
    status: "pending",
    emailVerified: false,
    approvedAt: null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    password: input.password,
  };

  const nextAdmins = existing
    ? admins.map((a) => (a.id === existing.id ? newAdmin : a))
    : [...admins, newAdmin];
  writeLocalAdmins(nextAdmins);

  const code = generateSixDigitCode();
  const otps = readLocalOtps().filter(
    (o) => !(o.email === email && o.purpose === "signup")
  );
  writeLocalOtps([
    ...otps,
    {
      email,
      code,
      purpose: "signup",
      expiresAt: Date.now() + 15 * 60 * 1000,
    },
  ]);

  const delivery = await deliverLocalCode(email, code, "signup");
  if (delivery.error) {
    return { success: false, error: delivery.error };
  }

  return {
    success: true,
    normalizedEmail: email,
    demoConfirmationCode: delivery.demoCode,
  };
}

export async function resendSignupConfirmationCode(
  rawEmail: string
): Promise<{ success: boolean; demoConfirmationCode?: string; error?: string }> {
  const email = rawEmail.trim().toLowerCase();

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
    });
    if (error) {
      return { success: false, error: error.message };
    }
    return { success: true };
  }

  const code = generateSixDigitCode();
  const otps = readLocalOtps().filter(
    (o) => !(o.email === email && o.purpose === "signup")
  );
  writeLocalOtps([
    ...otps,
    {
      email,
      code,
      purpose: "signup",
      expiresAt: Date.now() + 15 * 60 * 1000,
    },
  ]);
  const delivery = await deliverLocalCode(email, code, "signup");
  if (delivery.error) {
    return { success: false, error: delivery.error };
  }
  return { success: true, demoConfirmationCode: delivery.demoCode };
}

export interface VerifySignupCodeOutcome {
  success: boolean;
  autoApprovedSuperAdmin?: boolean;
  /** Compte déjà approuvé (créé par un Super Admin) : connexion immédiate possible. */
  preApproved?: boolean;
  error?: string;
}

export async function verifyAdminSignupCode(
  rawEmail: string,
  rawCode: string
): Promise<VerifySignupCodeOutcome> {
  const email = rawEmail.trim().toLowerCase();
  const token = rawCode.replace(/\s+/g, "");

  if (!/^\d{6,8}$/.test(token)) {
    return {
      success: false,
      error: "Veuillez saisir le code numérique reçu par email.",
    };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "signup",
    });

    if (error || !data.user) {
      return {
        success: false,
        error: "Code de confirmation invalide ou expiré. Vérifiez votre email.",
      };
    }

    const { data: profileRow } = await supabase
      .from("admin_profiles")
      .select("role, status")
      .eq("id", data.user.id)
      .maybeSingle();

    await logActivity({
      action: "account_registered",
      entityType: "account",
      entityId: data.user.id,
      entityLabel: email,
      details: "Email confirmé par code — demande d'accès soumise",
      actor: {
        id: data.user.id,
        email,
        fullName: String(data.user.user_metadata?.full_name ?? ""),
      },
    });

    // Déconnecter systématiquement pour imposer le passage par l'approbation (ou une connexion propre)
    await supabase.auth.signOut();

    const isAutoSuper =
      profileRow?.role === "super_admin" && profileRow?.status === "approved";

    return {
      success: true,
      autoApprovedSuperAdmin: isAutoSuper,
      preApproved: profileRow?.status === "approved" && !isAutoSuper,
    };
  }

  // Mode Démo Local
  const otps = readLocalOtps();
  const matchOtp = otps.find(
    (o) => o.email === email && o.purpose === "signup"
  );

  if (!matchOtp || matchOtp.code !== token) {
    return {
      success: false,
      error: "Code de confirmation incorrect.",
    };
  }

  if (Date.now() > matchOtp.expiresAt) {
    return {
      success: false,
      error: "Ce code a expiré. Demandez l'envoi d'un nouveau code.",
    };
  }

  const admins = readLocalAdmins();
  const target = admins.find((a) => a.email === email);
  if (!target) {
    return { success: false, error: "Demande d'inscription introuvable." };
  }

  const hasSuperAdmin = admins.some(
    (a) => a.role === "super_admin" && a.status === "approved"
  );

  // Compte déjà pré-approuvé par un Super Admin : on conserve son rôle et son statut.
  const preApproved = target.status === "approved";

  const updated: LocalStoredAdmin = preApproved
    ? {
        ...target,
        emailVerified: true,
        updatedAt: new Date().toISOString(),
      }
    : {
        ...target,
        emailVerified: true,
        role: !hasSuperAdmin ? "super_admin" : target.role,
        status: !hasSuperAdmin ? "approved" : "pending",
        approvedAt: !hasSuperAdmin ? new Date().toISOString() : null,
        updatedAt: new Date().toISOString(),
      };

  writeLocalAdmins(admins.map((a) => (a.id === target.id ? updated : a)));
  writeLocalOtps(
    otps.filter((o) => !(o.email === email && o.purpose === "signup"))
  );

  await logActivity({
    action: "account_registered",
    entityType: "account",
    entityId: updated.id,
    entityLabel: updated.email,
    details: preApproved
      ? "Email confirmé par code (compte créé par un Super Admin)"
      : "Email confirmé par code — demande d'accès soumise",
    actor: { id: updated.id, email: updated.email, fullName: updated.fullName },
  });

  return {
    success: true,
    autoApprovedSuperAdmin: !preApproved && !hasSuperAdmin,
    preApproved,
  };
}

// =============================================================================
// 3. Réinitialisation de mot de passe via Code de confirmation Email
// =============================================================================

export async function initiatePasswordResetCode(rawEmail: string): Promise<{
  success: boolean;
  normalizedEmail?: string;
  demoRecoveryCode?: string;
  error?: string;
}> {
  const emailCheck = await validateExistingEmail(rawEmail);
  if (!emailCheck.valid) {
    return { success: false, error: emailCheck.error };
  }
  const email = emailCheck.normalizedEmail;

  if (isSupabaseConfigured && supabase) {
    // Exige que l'email administrateur existe réellement dans admin_profiles
    const { data: existsData, error: rpcErr } = await supabase.rpc(
      "check_admin_email_exists",
      { target_email: email }
    );

    if (!rpcErr && existsData === false) {
      return {
        success: false,
        error:
          "Aucun compte administrateur vérifié n'est associé à cette adresse email.",
      };
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, normalizedEmail: email };
  }

  // Mode Démo Local : exige que le compte existe réellement
  const admins = readLocalAdmins();
  const target = admins.find(
    (a) => a.email.toLowerCase() === email && a.emailVerified
  );
  if (!target) {
    return {
      success: false,
      error:
        "Aucun compte administrateur vérifié n'existe avec cette adresse email.",
    };
  }

  const code = generateSixDigitCode();
  const otps = readLocalOtps().filter(
    (o) => !(o.email === email && o.purpose === "recovery")
  );
  writeLocalOtps([
    ...otps,
    {
      email,
      code,
      purpose: "recovery",
      expiresAt: Date.now() + 15 * 60 * 1000,
    },
  ]);

  const delivery = await deliverLocalCode(email, code, "recovery");
  if (delivery.error) {
    return { success: false, error: delivery.error };
  }

  return {
    success: true,
    normalizedEmail: email,
    demoRecoveryCode: delivery.demoCode,
  };
}

export async function confirmPasswordResetWithOtp(input: {
  email: string;
  code: string;
  newPassword: string;
}): Promise<{ success: boolean; error?: string }> {
  const email = input.email.trim().toLowerCase();
  const token = input.code.replace(/\s+/g, "");

  if (!/^\d{6,8}$/.test(token)) {
    return {
      success: false,
      error: "Veuillez saisir le code numérique reçu par email.",
    };
  }

  const pwdError = validateStrongPassword(input.newPassword);
  if (pwdError) {
    return { success: false, error: pwdError };
  }

  if (isSupabaseConfigured && supabase) {
    const { error: otpError } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "recovery",
    });

    if (otpError) {
      return {
        success: false,
        error:
          "Code de confirmation invalide ou expiré. Vérifiez le code reçu par email.",
      };
    }

    const { error: updateErr } = await supabase.auth.updateUser({
      password: input.newPassword,
    });

    await supabase.auth.signOut();

    if (updateErr) {
      return { success: false, error: updateErr.message };
    }

    return { success: true };
  }

  // Mode Démo Local
  const otps = readLocalOtps();
  const matchOtp = otps.find(
    (o) => o.email === email && o.purpose === "recovery"
  );

  if (!matchOtp || matchOtp.code !== token) {
    return {
      success: false,
      error: "Code de confirmation incorrect.",
    };
  }

  if (Date.now() > matchOtp.expiresAt) {
    return {
      success: false,
      error: "Ce code a expiré. Veuillez demander un nouveau code.",
    };
  }

  const admins = readLocalAdmins();
  const target = admins.find((a) => a.email === email);
  if (!target) {
    return { success: false, error: "Compte administrateur introuvable." };
  }

  const updated: LocalStoredAdmin = {
    ...target,
    password: input.newPassword,
    updatedAt: new Date().toISOString(),
  };

  writeLocalAdmins(admins.map((a) => (a.id === target.id ? updated : a)));
  writeLocalOtps(
    otps.filter((o) => !(o.email === email && o.purpose === "recovery"))
  );

  return { success: true };
}

// =============================================================================
// 4. Gouvernance Super Admin (Liste, Approbation, Refus, Suspension, Rôle)
// =============================================================================

export async function listAllAdminProfiles(): Promise<AdminProfileDTO[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("admin_profiles")
      .select(
        "id, email, full_name, role, status, email_verified, approved_at, created_at, updated_at"
      )
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as SupabaseAdminProfileRow[]).map(
      mapAdminProfileRow
    );
  }

  return readLocalAdmins()
    .map(stripPassword)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateAdminStatusBySuperAdmin(
  targetId: string,
  nextStatus: AdminAccountStatus,
  superAdminId: string
): Promise<AdminProfileDTO> {
  if (targetId === superAdminId && nextStatus !== "approved") {
    throw new Error(
      "Vous ne pouvez pas suspendre ou révoquer votre propre compte Super Administrateur."
    );
  }

  if (isSupabaseConfigured && supabase) {
    const payload: Record<string, unknown> = {
      status: nextStatus,
    };
    if (nextStatus === "approved") {
      payload.approved_at = new Date().toISOString();
      payload.approved_by = superAdminId;
    }

    const { data, error } = await supabase
      .from("admin_profiles")
      .update(payload)
      .eq("id", targetId)
      .select(
        "id, email, full_name, role, status, email_verified, approved_at, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      throw new Error(
        error?.message ?? "Impossible de modifier le statut de ce compte."
      );
    }

    const mapped = mapAdminProfileRow(
      data as unknown as SupabaseAdminProfileRow
    );
    await logStatusChange(mapped, nextStatus);
    return mapped;
  }

  const admins = readLocalAdmins();
  const target = admins.find((a) => a.id === targetId);
  if (!target) throw new Error("Compte introuvable.");

  const updated: LocalStoredAdmin = {
    ...target,
    status: nextStatus,
    approvedAt:
      nextStatus === "approved"
        ? new Date().toISOString()
        : target.approvedAt ?? null,
    updatedAt: new Date().toISOString(),
  };

  writeLocalAdmins(admins.map((a) => (a.id === targetId ? updated : a)));
  await logStatusChange(stripPassword(updated), nextStatus);
  return stripPassword(updated);
}

async function logStatusChange(
  profile: AdminProfileDTO,
  nextStatus: AdminAccountStatus
): Promise<void> {
  const action =
    nextStatus === "approved"
      ? "account_approved"
      : nextStatus === "rejected"
        ? "account_rejected"
        : "account_suspended";
  await logActivity({
    action,
    entityType: "account",
    entityId: profile.id,
    entityLabel: profile.email,
    details:
      nextStatus === "approved"
        ? "Accès administrateur approuvé / réactivé"
        : nextStatus === "rejected"
          ? "Demande d'accès refusée"
          : "Compte suspendu",
  });
}

export async function updateAdminRoleBySuperAdmin(
  targetId: string,
  nextRole: AdminRole,
  superAdminId: string
): Promise<AdminProfileDTO> {
  if (targetId === superAdminId && nextRole !== "super_admin") {
    throw new Error(
      "Vous ne pouvez pas retirer votre propre rôle Super Administrateur."
    );
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("admin_profiles")
      .update({ role: nextRole })
      .eq("id", targetId)
      .select(
        "id, email, full_name, role, status, email_verified, approved_at, created_at, updated_at"
      )
      .single();

    if (error || !data) {
      throw new Error(
        error?.message ?? "Impossible de modifier le rôle de ce compte."
      );
    }
    const mapped = mapAdminProfileRow(
      data as unknown as SupabaseAdminProfileRow
    );
    await logRoleChange(mapped);
    return mapped;
  }

  const admins = readLocalAdmins();
  const target = admins.find((a) => a.id === targetId);
  if (!target) throw new Error("Compte introuvable.");

  const updated: LocalStoredAdmin = {
    ...target,
    role: nextRole,
    updatedAt: new Date().toISOString(),
  };

  writeLocalAdmins(admins.map((a) => (a.id === targetId ? updated : a)));
  await logRoleChange(stripPassword(updated));
  return stripPassword(updated);
}

async function logRoleChange(profile: AdminProfileDTO): Promise<void> {
  await logActivity({
    action: "role_changed",
    entityType: "account",
    entityId: profile.id,
    entityLabel: profile.email,
    details:
      profile.role === "super_admin"
        ? "Nommé Super Administrateur"
        : "Rétrogradé Administrateur standard",
  });
}

export async function deleteAdminProfileBySuperAdmin(
  targetId: string,
  superAdminId: string,
  targetEmail = ""
): Promise<void> {
  if (targetId === superAdminId) {
    throw new Error("Vous ne pouvez pas supprimer votre propre compte.");
  }

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase
      .from("admin_profiles")
      .delete()
      .eq("id", targetId);
    if (error) throw new Error(error.message);
  } else {
    writeLocalAdmins(readLocalAdmins().filter((a) => a.id !== targetId));
  }

  await logActivity({
    action: "account_deleted",
    entityType: "account",
    entityId: targetId,
    entityLabel: targetEmail,
    details: "Fiche administrateur supprimée",
  });
}

// =============================================================================
// 5. Connexion par code reçu par email (sans mot de passe) & Google
// =============================================================================

export async function requestLoginCode(
  rawEmail: string
): Promise<{ success: boolean; demoCode?: string; error?: string; normalizedEmail?: string }> {
  const emailCheck = await validateExistingEmail(rawEmail);
  if (!emailCheck.valid) return { success: false, error: emailCheck.error };
  const email = emailCheck.normalizedEmail;

  if (isSupabaseConfigured && supabase) {
    const { data: exists, error: rpcErr } = await supabase.rpc(
      "check_admin_email_exists",
      { target_email: email }
    );
    if (!rpcErr && exists === false) {
      return {
        success: false,
        error: "Aucun compte administrateur vérifié n'existe avec cet email.",
      };
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });
    if (error) return { success: false, error: error.message };
    return { success: true, normalizedEmail: email };
  }

  const target = readLocalAdmins().find(
    (a) => a.email.toLowerCase() === email && a.emailVerified
  );
  if (!target) {
    return {
      success: false,
      error: "Aucun compte administrateur vérifié n'existe avec cet email.",
    };
  }
  const code = generateSixDigitCode();
  writeLocalOtps([
    ...readLocalOtps().filter(
      (o) => !(o.email === email && o.purpose === "login")
    ),
    { email, code, purpose: "login", expiresAt: Date.now() + 15 * 60 * 1000 },
  ]);
  const delivery = await deliverLocalCode(email, code, "login");
  if (delivery.error) return { success: false, error: delivery.error };
  return { success: true, normalizedEmail: email, demoCode: delivery.demoCode };
}

export async function verifyLoginCode(
  rawEmail: string,
  rawCode: string,
  requireSuperAdmin = false
): Promise<SignInOutcome> {
  const email = rawEmail.trim().toLowerCase();
  const token = rawCode.replace(/\s+/g, "");
  if (!/^\d{6,8}$/.test(token)) {
    return { error: "Veuillez saisir le code numérique reçu par email." };
  }

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: "email",
    });
    if (error || !data.user) {
      return { error: "Code invalide ou expiré. Vérifiez votre email." };
    }
    return finalizeSupabaseSignIn(data.user.id, requireSuperAdmin);
  }

  const otps = readLocalOtps();
  const match = otps.find((o) => o.email === email && o.purpose === "login");
  if (!match || match.code !== token) {
    return { error: "Code de connexion incorrect." };
  }
  if (Date.now() > match.expiresAt) {
    return { error: "Ce code a expiré. Demandez un nouveau code." };
  }
  const account = readLocalAdmins().find((a) => a.email.toLowerCase() === email);
  if (!account) return { error: "Compte administrateur introuvable." };

  if (account.status === "pending") {
    return {
      pendingApproval: true,
      error:
        "Votre adresse email est vérifiée, mais votre compte est en attente d'approbation par le Super Administrateur.",
    };
  }
  if (account.status !== "approved") {
    return { error: "Ce compte administrateur n'est pas actif." };
  }
  if (requireSuperAdmin && account.role !== "super_admin") {
    return {
      error:
        "Accès refusé : cet espace est strictement réservé au Super Administrateur.",
    };
  }

  if (!requireSuperAdmin && account.role === "super_admin") {
    return { error: SUPER_ADMIN_USE_PRIVATE_LINK };
  }

  writeLocalOtps(otps.filter((o) => !(o.email === email && o.purpose === "login")));
  sessionStorage.setItem(SESSION_ADMIN_ID_KEY, account.id);
  const profile = stripPassword(account);
  setCurrentActor(profile);
  await logActivity({
    action: "login",
    entityType: "auth",
    entityId: profile.id,
    entityLabel: profile.email,
    details: "Connexion par code reçu par email",
    actor: profile,
  });
  return { profile };
}

export function isGoogleLoginAvailable(): boolean {
  return isSupabaseConfigured;
}

export async function startGoogleSignIn(
  requireSuperAdmin = false
): Promise<{ error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      error:
        "La connexion Google nécessite Supabase (voir README). Utilisez le mot de passe ou le code email.",
    };
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}${
        requireSuperAdmin ? SUPER_ADMIN_ROUTES.approvals : ADMIN_ROUTES.dashboard
      }`,
    },
  });
  return error ? { error: error.message } : {};
}

// =============================================================================
// 6. Création de compte par le Super Admin
// =============================================================================

export async function createAdminAccountBySuperAdmin(input: {
  fullName: string;
  email: string;
  password: string;
  role: AdminRole;
  superAdminId: string;
}): Promise<{ success: boolean; demoConfirmationCode?: string; error?: string; email?: string }> {
  const cleanName = input.fullName.trim();
  if (cleanName.length < 2) {
    return { success: false, error: "Veuillez renseigner le nom complet (2 caractères minimum)." };
  }
  const emailCheck = await validateExistingEmail(input.email);
  if (!emailCheck.valid) return { success: false, error: emailCheck.error };
  const pwdError = validateStrongPassword(input.password);
  if (pwdError) return { success: false, error: pwdError };
  const email = emailCheck.normalizedEmail;

  if (isSupabaseConfigured && supabase) {
    const url = (import.meta.env.VITE_SUPABASE_URL as string).trim();
    const key = (import.meta.env.VITE_SUPABASE_ANON_KEY as string).trim();
    // Client temporaire sans session : la session du Super Admin reste intacte.
    const tmp = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { data, error } = await tmp.auth.signUp({
      email,
      password: input.password,
      options: { data: { full_name: cleanName } },
    });
    if (error) {
      return {
        success: false,
        error: error.message.toLowerCase().includes("already registered")
          ? ALREADY_USED_MESSAGE
          : error.message,
      };
    }
    if (
      !data.user ||
      (Array.isArray(data.user.identities) && data.user.identities.length === 0)
    ) {
      return { success: false, error: ALREADY_USED_MESSAGE };
    }

    // Le compte reste « en attente » : après confirmation de l'email par code,
    // il devra être approuvé par un Super Admin avant toute connexion.
    // Le rôle souhaité est mémorisé (sans effet tant que le compte n'est pas approuvé).
    if (input.role === "super_admin") {
      await supabase
        .from("admin_profiles")
        .update({ role: input.role })
        .eq("id", data.user.id);
    }

    await logActivity({
      action: "account_created_by_super_admin",
      entityType: "account",
      entityId: data.user.id,
      entityLabel: email,
      details: `Compte ${input.role === "super_admin" ? "Super Admin" : "Admin"} créé — code de confirmation envoyé par email, en attente d'approbation après confirmation`,
    });
    return { success: true, email };
  }

  const admins = readLocalAdmins();
  if (admins.some((a) => a.email.toLowerCase() === email)) {
    return { success: false, error: ALREADY_USED_MESSAGE };
  }
  const now = new Date().toISOString();
  const created: LocalStoredAdmin = {
    id: `adm-${Date.now()}`,
    email,
    fullName: cleanName,
    role: input.role,
    status: "pending",
    emailVerified: false,
    approvedAt: null,
    createdAt: now,
    updatedAt: now,
    password: input.password,
  };
  writeLocalAdmins([...admins, created]);

  const code = generateSixDigitCode();
  writeLocalOtps([
    ...readLocalOtps().filter((o) => !(o.email === email && o.purpose === "signup")),
    { email, code, purpose: "signup", expiresAt: Date.now() + 15 * 60 * 1000 },
  ]);
  const delivery = await deliverLocalCode(email, code, "signup");
  if (delivery.error) return { success: false, error: delivery.error };

  await logActivity({
    action: "account_created_by_super_admin",
    entityType: "account",
    entityId: created.id,
    entityLabel: email,
    details: `Compte ${input.role === "super_admin" ? "Super Admin" : "Admin"} créé — code de confirmation envoyé par email, en attente d'approbation après confirmation`,
  });
  return { success: true, email, demoConfirmationCode: delivery.demoCode };
}
