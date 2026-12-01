import { Link } from "react-router-dom";
import { Mail, MapPin, MessageCircle } from "lucide-react";
import { useStoreSettings } from "../../context/StoreContext";
import { ADMIN_ROUTES } from "../../lib/routes";
import {
  buildGeneralWhatsAppMessage,
  buildWhatsAppUrl,
  formatDisplayPhone,
} from "../../lib/whatsapp";

export function Footer(): JSX.Element {
  const { settings } = useStoreSettings();
  const currentYear = new Date().getFullYear();

  const whatsappHref = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildGeneralWhatsAppMessage()
  );

  const socialEntries = [
    { label: "Instagram", url: settings.socialLinks.instagram },
    { label: "Facebook", url: settings.socialLinks.facebook },
    { label: "Pinterest", url: settings.socialLinks.pinterest },
    { label: "TikTok", url: settings.socialLinks.tiktok },
    { label: "LinkedIn", url: settings.socialLinks.linkedin },
  ].filter((entry): entry is { label: string; url: string } =>
    Boolean(entry.url)
  );

  return (
    <footer className="border-t border-beige bg-noir text-creme">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
          {/* Maison CARNET avec Logo officiel version claire */}
          <div className="lg:col-span-5">
            <Link to="/" className="inline-block">
              <img
                src="/images/logo-carnet-light.png"
                alt="CARNET — Art & Peinture"
                className="h-16 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 font-serif text-lg italic text-beige/90">
              « L&apos;art de Madagascar, chez vous. »
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-beige/75">
              Maison dédiée à la décoration artisanale malgache. Tableaux
              texturés, pots sculpturaux et pièces de caractère façonnés à la
              main par nos maîtres artisans à Madagascar.
            </p>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-light">
              Découvrir
            </h3>
            <ul className="mt-5 space-y-3 text-sm text-beige/80">
              <li>
                <Link to="/catalogue" className="transition-colors hover:text-white">
                  Toutes les créations
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogue?categorie=tableaux"
                  className="transition-colors hover:text-white"
                >
                  Tableaux décoratifs
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogue?categorie=pots"
                  className="transition-colors hover:text-white"
                >
                  Pots artisanaux
                </Link>
              </li>
              <li>
                <Link to="/a-propos" className="transition-colors hover:text-white">
                  Notre histoire &amp; savoir-faire
                </Link>
              </li>
              <li>
                <Link to="/paiement" className="transition-colors hover:text-white">
                  Informations de paiement
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Réseaux */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-terracotta-light">
              Contact &amp; Accompagnement
            </h3>
            <ul className="mt-5 space-y-3.5 text-sm text-beige/80">
              <li>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 text-terracotta-light" />
                  <span>
                    WhatsApp : {formatDisplayPhone(settings.whatsappNumber)}
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2.5 transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 text-terracotta-light" />
                  <span>{settings.email}</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5 text-beige/70">
                <MapPin className="h-4 w-4 shrink-0 text-terracotta-light" />
                <span>Antananarivo, Madagascar — Expédition sur demande</span>
              </li>
            </ul>

            {socialEntries.length > 0 && (
              <div className="mt-6">
                <p className="text-xs uppercase tracking-[0.18em] text-beige/55">
                  Suivez nos ateliers
                </p>
                <div className="mt-3 flex flex-wrap gap-4">
                  {socialEntries.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-b border-beige/30 pb-0.5 text-xs uppercase tracking-[0.14em] text-beige/85 transition-colors hover:border-terracotta-light hover:text-white"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-beige/15 pt-8 text-xs text-beige/55 sm:flex-row">
          <p>© {currentYear} CARNET — Art &amp; Peinture. Tous droits réservés.</p>
          <Link
            to={ADMIN_ROUTES.login}
            className="transition-colors hover:text-white"
          >
            Connexion admin
          </Link>
          <p>Catalogue d&apos;artisanat d&apos;art malgache.</p>
        </div>
      </div>
    </footer>
  );
}
