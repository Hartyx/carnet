import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Compass, HeartHandshake, SunMedium } from "lucide-react";
import { WhatsAppButton } from "../../components/public/WhatsAppButton";
import { useStoreSettings } from "../../context/StoreContext";

export function AboutPage(): JSX.Element {
  const { settings } = useStoreSettings();

  useEffect(() => {
    document.title = "Notre Histoire — CARNET Art & Peinture";
  }, []);

  return (
    <div className="bg-creme">
      <section className="mx-auto max-w-4xl px-5 pb-14 pt-14 text-center sm:px-8 sm:pt-20">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-terracotta">
          Maison CARNET
        </span>
        <h1 className="mt-4 font-serif text-4xl leading-tight text-noir sm:text-5xl">
          Un carnet de voyage dédié aux mains créatrices de Madagascar
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-marron/85 sm:text-lg">
          CARNET est né d&apos;une conviction simple : les matières et les
          gestes ancestraux de la Grande Île portent en eux une modernité
          intemporelle capable d&apos;habiter les intérieurs les plus exigeants.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden bg-beige shadow-editorial">
              <img
                src="/images/artisanat-atelier.jpg"
                alt="Travail manuel de la terre cuite dans un atelier partenaire à Madagascar"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          <div className="space-y-5 lg:col-span-6">
            <h2 className="font-serif text-3xl text-noir sm:text-4xl">
              De la terre rouge aux murs contemporains
            </h2>
            <p className="text-base leading-relaxed text-marron/85">
              Chaque tableau et chaque pot que nous présentons est le fruit de
              rencontres avec des peintres, céramistes et sculpteurs établis à
              Antananarivo, Ambatolampy ou dans le sud malgache. Nous ne
              cherchons pas la standardisation industrielle, mais la vibration
              d&apos;une surface travaillée au couteau, la chaleur d&apos;une
              argile polie au galet ou la subtilité d&apos;un pigment naturel.
            </p>
            <p className="text-base leading-relaxed text-marron/85">
              Comme les pages d&apos;un carnet d&apos;esquisses, nos collections
              rassemblent des pièces choisies une à une pour leur justesse de
              proportion, leur palette apaisante et leur présence architecturale.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-beige bg-beige/35 py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
              Nos engagements
            </span>
            <h2 className="mt-3 font-serif text-3xl text-noir sm:text-4xl">
              Ce qui guide chacune de nos sélections
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="bg-white p-8 shadow-card">
              <SunMedium className="h-7 w-7 text-terracotta" strokeWidth={1.5} />
              <h3 className="mt-5 font-serif text-2xl text-noir">
                Authenticité des matières
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-marron/80">
                Terres chamottées, oxydes naturels, fibres végétales tressées et
                châssis en bois massif issus de filières locales responsables.
              </p>
            </div>

            <div className="bg-white p-8 shadow-card">
              <HeartHandshake className="h-7 w-7 text-terracotta" strokeWidth={1.5} />
              <h3 className="mt-5 font-serif text-2xl text-noir">
                Relation directe &amp; humaine
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-marron/80">
                De l&apos;atelier jusqu&apos;à votre salon, nous privilégions un
                accompagnement personnalisé, sans intermédiaire superflu.
              </p>
            </div>

            <div className="bg-white p-8 shadow-card">
              <Compass className="h-7 w-7 text-terracotta" strokeWidth={1.5} />
              <h3 className="mt-5 font-serif text-2xl text-noir">
                Rayonnement culturel
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-marron/80">
                Faire voyager l&apos;excellence de l&apos;artisanat malgache
                auprès des amateurs de décoration à Madagascar et à
                l&apos;international.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 py-20 text-center sm:px-8">
        <h2 className="font-serif text-3xl text-noir sm:text-4xl">
          Envie de découvrir nos créations disponibles ?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-marron/80 sm:text-base">
          Parcourez notre catalogue ou échangez directement avec nous pour un
          projet de décoration résidentielle, hôtelière ou professionnelle.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2.5 bg-noir px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-creme transition-colors hover:bg-marron"
          >
            <span>Explorer le catalogue</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <WhatsAppButton
            whatsappNumber={settings.whatsappNumber}
            label="Parler à notre équipe"
          />
        </div>
      </section>
    </div>
  );
}
