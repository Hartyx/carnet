/**
 * Envoi RÉEL des codes de confirmation par email en mode aperçu local (sans Supabase).
 * Utilise EmailJS (https://www.emailjs.com) : aucun serveur à héberger.
 *
 * Variables .env requises :
 *   VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, VITE_EMAILJS_PUBLIC_KEY
 * Le modèle EmailJS doit utiliser les variables : {{to_email}}, {{code}}, {{subject_line}}, {{message}}
 *
 * Avec Supabase configuré, les emails sont envoyés par Supabase Auth (aucun réglage ici).
 */
const SERVICE_ID = (import.meta.env.VITE_EMAILJS_SERVICE_ID as string | undefined)?.trim() ?? "";
const TEMPLATE_ID = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID as string | undefined)?.trim() ?? "";
const PUBLIC_KEY = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY as string | undefined)?.trim() ?? "";

export const isEmailServiceConfigured: boolean = Boolean(
  SERVICE_ID && TEMPLATE_ID && PUBLIC_KEY
);

export type CodePurpose = "signup" | "recovery" | "login";

const PURPOSE_TEXT: Record<CodePurpose, { subject: string; message: string }> = {
  signup: {
    subject: "CARNET — Code de confirmation de votre compte administrateur",
    message:
      "Voici votre code de confirmation à 6 chiffres. Après validation, votre demande sera soumise à l'approbation du Super Administrateur.",
  },
  recovery: {
    subject: "CARNET — Réinitialisation de votre mot de passe",
    message: "Voici votre code de sécurité à 6 chiffres pour choisir un nouveau mot de passe.",
  },
  login: {
    subject: "CARNET — Votre code de connexion",
    message: "Voici votre code de connexion à 6 chiffres (valable 15 minutes).",
  },
};

export async function sendCodeByEmail(
  toEmail: string,
  code: string,
  purpose: CodePurpose
): Promise<{ sent: boolean; error?: string }> {
  if (!isEmailServiceConfigured) {
    return { sent: false };
  }
  try {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: SERVICE_ID,
        template_id: TEMPLATE_ID,
        user_id: PUBLIC_KEY,
        template_params: {
          to_email: toEmail,
          code,
          subject_line: PURPOSE_TEXT[purpose].subject,
          message: PURPOSE_TEXT[purpose].message,
        },
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        sent: false,
        error: `L'envoi de l'email a échoué (${res.status}). ${text}`.trim(),
      };
    }
    return { sent: true };
  } catch {
    return { sent: false, error: "Impossible de contacter le service d'envoi d'emails." };
  }
}
