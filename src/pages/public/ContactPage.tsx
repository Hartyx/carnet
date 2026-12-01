import { useEffect } from "react";
import { Mail, MapPin, MessageCircle, Clock } from "lucide-react";
import { WhatsAppButton } from "../../components/public/WhatsAppButton";
import { useStoreSettings } from "../../context/StoreContext";
import { formatDisplayPhone } from "../../lib/whatsapp";

export function ContactPage(): JSX.Element {
  const { settings } = useStoreSettings();

  useEffect(() => {
    document.title = "Contact — CARNET Art & Peinture";
  }, []);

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
    <div className="bg-creme pb-24 pt-12 sm:pt-16">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.24em] text-terracotta">
            Échanger avec nous
          </span>
          <h1 className="mt-3 font-serif text-4xl text-noir sm:text-5xl">
            Contact &amp; Accompagnement
          </h1>
          <p className="mt-4 text-base leading-relaxed text-marron/85">
            Vous souhaitez vérifier la disponibilité d&apos;une œuvre, recevoir
            des photographies complémentaires en lumière naturelle ou organiser
            une expédition ? Notre équipe vous répond personnellement.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="flex flex-col justify-between bg-noir p-8 text-creme shadow-editorial sm:p-12 lg:col-span-7">
            <div>
              <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-terracotta/20 text-terracotta-light">
                <MessageCircle className="h-6 w-6" />
              </div>
              <h2 className="mt-6 font-serif text-3xl sm:text-4xl">
                Messagerie directe WhatsApp
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-beige/80 sm:text-base">
                Le moyen le plus rapide et le plus convivial pour échanger avec
                l&apos;atelier CARNET. Envoyez-nous le nom de la création qui
                vous inspire : nous vous renseignons rapidement sur la pièce,
                les modalités de retrait à Antananarivo ou d&apos;envoi soigné.
              </p>

              <p className="mt-6 font-mono text-lg text-beige">
                {formatDisplayPhone(settings.whatsappNumber)}
              </p>
            </div>

            <div className="mt-9">
              <WhatsAppButton
                whatsappNumber={settings.whatsappNumber}
                label="Démarrer une conversation WhatsApp"
              />
            </div>
          </div>

          <div className="space-y-6 bg-white p-8 shadow-card sm:p-10 lg:col-span-5">
            <div className="flex items-start gap-4 border-b border-beige pb-6">
              <Mail className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-marron/70">
                  Courrier électronique
                </h3>
                <a
                  href={`mailto:${settings.email}`}
                  className="mt-1.5 block font-serif text-xl text-noir transition-colors hover:text-terracotta"
                >
                  {settings.email}
                </a>
                <p className="mt-1 text-xs text-marron/70">
                  Pour les demandes professionnelles, architectes
                  d&apos;intérieur et partenariats.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 border-b border-beige pb-6">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-marron/70">
                  Ancrage
                </h3>
                <p className="mt-1.5 font-serif text-xl text-noir">
                  Antananarivo, Madagascar
                </p>
                <p className="mt-1 text-xs text-marron/70">
                  Présentation sur rendez-vous &amp; expédition sécurisée sur
                  demande.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-marron/70">
                  Disponibilité
                </h3>
                <p className="mt-1.5 text-sm font-medium text-noir">
                  Lundi au Samedi • 8h30 – 18h00 (UTC+3)
                </p>
              </div>
            </div>

            {socialEntries.length > 0 && (
              <div className="border-t border-beige pt-6">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-marron/70">
                  Réseaux sociaux
                </h3>
                <div className="mt-3 flex flex-wrap gap-3">
                  {socialEntries.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-beige px-4 py-2 text-xs font-medium uppercase tracking-[0.14em] text-marron transition-colors hover:border-marron hover:bg-creme hover:text-noir"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
