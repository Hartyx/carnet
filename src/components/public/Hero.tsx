import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export function Hero(): JSX.Element {
  return (
    <section className="relative overflow-hidden bg-creme">
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-8 sm:px-8 md:pb-24 md:pt-12 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <span className="inline-block text-xs font-medium uppercase tracking-[0.26em] text-terracotta">
              CARNET • Art &amp; Peinture
            </span>

            <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.12] text-noir sm:text-5xl lg:text-[3.4rem]">
              L&apos;art de Madagascar, chez vous.
            </h1>

            <p className="mt-6 text-base leading-relaxed text-marron/90 sm:text-lg">
              CARNET réunit des tableaux décoratifs et des pots sculpturaux
              façonnés à la main par les artisans de la Grande Île. Des matières
              naturelles, une élégance minérale et des pièces singulières
              pensées pour sublimer les intérieurs d&apos;ici et d&apos;ailleurs.
            </p>

            <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link
                to="/catalogue"
                className="group inline-flex items-center justify-center gap-3 bg-terracotta px-8 py-4 text-xs font-medium uppercase tracking-[0.18em] text-white transition-all duration-300 hover:bg-terracotta-dark"
              >
                <span>Découvrir le catalogue</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>

              <Link
                to="/a-propos"
                className="inline-flex items-center justify-center border border-marron/30 px-7 py-4 text-xs font-medium uppercase tracking-[0.18em] text-marron transition-colors duration-300 hover:border-marron hover:bg-beige/40"
              >
                Notre histoire
              </Link>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-6 border-t border-beige pt-7">
              <div>
                <p className="font-serif text-2xl text-noir">100%</p>
                <p className="mt-1 text-xs text-marron/75">Façonné à la main</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-noir">Origine</p>
                <p className="mt-1 text-xs text-marron/75">Ateliers de Madagascar</p>
              </div>
              <div>
                <p className="font-serif text-2xl text-noir">Direct</p>
                <p className="mt-1 text-xs text-marron/75">QR Code &amp; WhatsApp</p>
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-beige shadow-editorial sm:aspect-[5/4]">
              <img
                src="/images/hero-carnet.jpg"
                alt="Intérieur chaleureux mettant en scène un tableau artisanal et des pots en terre cuite malgaches signés CARNET"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
              />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-noir/5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
