/**
 * Validation stricte d'adresse email réelle :
 * 1. Syntaxe RFC stricte
 * 2. Blocage des domaines jetables / temporaires / fictifs
 * 3. Vérification DNS en direct (enregistrements MX / A) confirmant que le domaine existe
 *    réellement et possède un serveur de messagerie actif (avec repli gracieux hors-ligne).
 */

const DISPOSABLE_OR_FAKE_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "test.fr",
  "invalid.com",
  "localhost",
  "mailinator.com",
  "yopmail.com",
  "yopmail.fr",
  "yopmail.net",
  "tempmail.com",
  "temp-mail.org",
  "10minutemail.com",
  "guerrillamail.com",
  "guerrillamailblock.com",
  "sharklasers.com",
  "grr.la",
  "pokemail.net",
  "trashmail.com",
  "trashmail.fr",
  "fakeinbox.com",
  "maildrop.cc",
  "getnada.com",
  "dispostable.com",
  "throwawaymail.com",
  "mohmal.com",
  "mailnesia.com",
  "tempail.com",
]);

const COMMON_DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmail.co": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
};

const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

interface DnsJsonResponse {
  Status?: number;
  Answer?: Array<{ type: number; data: string }>;
}

async function checkDomainHasMailServer(domain: string): Promise<boolean> {
  // En mode aperçu local, autoriser uniquement le domaine officiel de démo CARNET
  if (domain === "carnet-madagascar.com") {
    return true;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 4500);

  try {
    const mxResp = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=MX`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }
    );

    if (!mxResp.ok) {
      // Si le service DNS tiers ne répond pas, ne pas bloquer artificiellement :
      // le code OTP envoyé par email validera l'existence réelle de la boîte.
      return true;
    }

    const mxData = (await mxResp.json()) as DnsJsonResponse;

    // Status === 3 correspond à NXDOMAIN (le nom de domaine n'existe pas sur Internet)
    if (mxData.Status === 3) {
      return false;
    }

    if (
      mxData.Status === 0 &&
      Array.isArray(mxData.Answer) &&
      mxData.Answer.some(
        (ans) => ans.type === 15 && ans.data.trim() !== "0 ."
      )
    ) {
      return true;
    }

    // Repli RFC 5321 : certains domaines reçoivent sur leur enregistrement A
    const aResp = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=A`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }
    );
    if (!aResp.ok) return true;
    const aData = (await aResp.json()) as DnsJsonResponse;
    if (aData.Status === 3) return false;
    return Boolean(
      aData.Status === 0 &&
        Array.isArray(aData.Answer) &&
        aData.Answer.length > 0
    );
  } catch {
    // Hors connexion réseau ou iframe restreinte : la vérification finale par code OTP email fait foi
    return true;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export interface EmailValidationResult {
  valid: boolean;
  normalizedEmail: string;
  error?: string;
}

export async function validateExistingEmail(
  rawEmail: string
): Promise<EmailValidationResult> {
  const normalized = rawEmail.trim().toLowerCase();

  if (!normalized) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: "Veuillez saisir une adresse email.",
    };
  }

  if (
    normalized.length > 254 ||
    !STRICT_EMAIL_REGEX.test(normalized) ||
    normalized.includes("..")
  ) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: "Le format de cette adresse email est invalide.",
    };
  }

  const parts = normalized.split("@");
  if (parts.length !== 2) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: "Adresse email invalide.",
    };
  }

  const [localPart, domain] = parts;
  if (
    !localPart ||
    localPart.startsWith(".") ||
    localPart.endsWith(".") ||
    localPart.length > 64
  ) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: "L'identifiant avant le @ est invalide.",
    };
  }

  const tld = domain.split(".").pop() ?? "";
  if (tld.length < 2 || /^\d+$/.test(tld)) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: "L'extension du domaine email est invalide.",
    };
  }

  if (DISPOSABLE_OR_FAKE_DOMAINS.has(domain)) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error:
        "Ce compte mail n'existe pas : les adresses email temporaires, jetables ou fictives ne sont pas autorisées. Utilisez une adresse email réelle.",
    };
  }

  const suggestedDomain = COMMON_DOMAIN_TYPOS[domain];
  if (suggestedDomain) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: `Le domaine « ${domain} » semble contenir une faute de frappe. Vouliez-vous écrire « ${localPart}@${suggestedDomain} » ?`,
    };
  }

  const domainExists = await checkDomainHasMailServer(domain);
  if (!domainExists) {
    return {
      valid: false,
      normalizedEmail: normalized,
      error: `Ce compte mail n'existe pas : le domaine « ${domain} » est introuvable ou ne peut pas recevoir d'emails. Utilisez votre vraie adresse email.`,
    };
  }

  return {
    valid: true,
    normalizedEmail: normalized,
  };
}

export function validateStrongPassword(password: string): string | null {
  if (password.length < 8) {
    return "Le mot de passe doit contenir au moins 8 caractères.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Le mot de passe doit contenir au moins une lettre majuscule.";
  }
  if (!/[a-z]/.test(password)) {
    return "Le mot de passe doit contenir au moins une lettre minuscule.";
  }
  if (!/\d/.test(password)) {
    return "Le mot de passe doit contenir au moins un chiffre.";
  }
  return null;
}
