import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, HandHeart, Lock, Palette, Sparkles } from "lucide-react";
import { Hero } from "../../components/public/Hero";
import { CategoryCard } from "../../components/public/CategoryCard";
import { ProductCard } from "../../components/public/ProductCard";
import { WhatsAppButton } from "../../components/public/WhatsAppButton";
import { useStoreSettings } from "../../context/StoreContext";
import { ADMIN_ROUTES } from "../../lib/routes";
import {
  listFeaturedProducts,
  listPublicCategories,
} from "../../services/dataService";
import type { CategoryDTO, ProductDTO } from "../../types";

export function HomePage(): JSX.Element {
  const { settings } = useStoreSettings();
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductDTO[]>([]);

  useEffect(() => {
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", settings.siteDescription);
  }, [settings.siteDescription]);

  useEffect(() => {
    document.title = "CARNET — Art & Peinture | Décoration artisanale malgache";
    void Promise.all([listPublicCategories(), listFeaturedProducts(4)]).then(
      ([cats, featured]) => {
        setCategories(cats);
        setFeaturedProducts(featured);
      }
    );
  }, []);

  const getCategoryCover = (slug: string): string => {
    if (slug === "pots") return "/images/produit-pot-1.jpg";
    return "/images/produit-tableau-1.jpg";
  };

  return (
    <div>
      {/* 1. Hero éditorial */}
      <Hero />

      {/* 2. Nos collections */}
      <section className="border-t border-beige/70 bg-creme py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
                Nos univers
              </span>
              <h2 className="mt-3 font-serif text-3xl text-noir sm:text-4xl">
                Deux expressions d&apos;un même territoire
              </h2>
            </div>
            <Link
              to="/catalogue"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-marron transition-colors hover:text-terracotta"
            >
              <span>Tout le catalogue</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2">
            {categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                category={cat}
                coverImage={getCategoryCover(cat.slug)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. Pièces mises en avant */}
      {featuredProducts.length > 0 && (
        <section className="bg-beige/40 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
                Sélection de l&apos;atelier
              </span>
              <h2 className="mt-3 font-serif text-3xl text-noir sm:text-4xl">
                Pièces coup de cœur
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-marron/80 sm:text-base">
                Cliquez sur la photo d&apos;une création pour découvrir son
                histoire, son tarif et son QR Code de règlement direct.
              </p>
            </div>

            <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-14 text-center">
              <Link
                to="/catalogue"
                className="inline-flex items-center gap-3 border border-marron bg-transparent px-8 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-noir transition-all duration-300 hover:bg-marron hover:text-creme"
              >
                <span>Parcourir toutes les créations</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 4. Savoir-faire Malgache */}
      <section className="bg-creme py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden bg-beige shadow-editorial">
                <img
                  src="/images/artisanat-atelier.jpg"
                  alt="Artisan malgache façonnant une poterie en terre cuite dans son atelier"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
                L&apos;âme de Madagascar
              </span>
              <h2 className="mt-3 font-serif text-3xl leading-tight text-noir sm:text-4xl">
                La noblesse du geste lent et des terres originelles
              </h2>
              <p className="mt-5 text-base leading-relaxed text-marron/85">
                Des Hautes Terres d&apos;Antananarivo aux ateliers céramistes
                d&apos;Ambatolampy, chaque création CARNET naît d&apos;un
                dialogue respectueux entre l&apos;artisan et la matière brute :
                argiles rouges, pigments minéraux, fibres de raphia et bois
                locaux.
              </p>

              <div className="mt-8 space-y-5 border-t border-beige pt-7">
                <div className="flex items-start gap-4">
                  <Palette className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
                  <div>
                    <h3 className="font-serif text-xl text-noir">
                      Matières naturelles &amp; pigments minéraux
                    </h3>
                    <p className="mt-1 text-sm text-marron/80">
                      Des teintes ocres, sable et charbon inspirées des paysages
                      de la Grande Île.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <HandHeart className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
                  <div>
                    <h3 className="font-serif text-xl text-noir">
                      Valorisation directe des ateliers
                    </h3>
                    <p className="mt-1 text-sm text-marron/80">
                      Des séries confidentielles qui respectent le temps de
                      création et la juste rémunération des artisans.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Sparkles className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
                  <div>
                    <h3 className="font-serif text-xl text-noir">
                      Caractère singulier
                    </h3>
                    <p className="mt-1 text-sm text-marron/80">
                      Les légères variations de grain et de patine signent
                      l&apos;authenticité du travail manuel.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-9">
                <Link
                  to="/a-propos"
                  className="inline-flex items-center gap-2 border-b border-terracotta pb-1 text-xs font-semibold uppercase tracking-[0.18em] text-terracotta transition-colors hover:border-noir hover:text-noir"
                >
                  <span>Découvrir l&apos;histoire de CARNET</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Bandeau Contact & Commande Directe */}
      <section className="bg-marron py-16 text-creme sm:py-20">
        <div className="mx-auto max-w-5xl px-6 text-center sm:px-8">
          <span className="text-xs uppercase tracking-[0.24em] text-beige/80">
            Conseil personnalisé &amp; acquisition simple
          </span>
          <h2 className="mt-4 font-serif text-3xl sm:text-4xl">
            Une pièce attire votre regard ?
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-beige/85 sm:text-base">
            CARNET privilégie l&apos;échange humain : cliquez sur la photo
            d&apos;une œuvre pour consulter sa description, son tarif et son QR
            Code bancaire, puis écrivez-nous sur WhatsApp pour organiser votre
            livraison.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <WhatsAppButton
              whatsappNumber={settings.whatsappNumber}
              label="Échanger sur WhatsApp"
            />
            <Link
              to="/paiement"
              className="inline-flex items-center justify-center border border-beige/40 px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-creme transition-colors hover:border-creme hover:bg-white/10"
            >
              Modalités de règlement
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Accès équipe : connexion en tant qu'administrateur */}
      <section className="border-t border-beige bg-creme py-10">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 text-center sm:flex-row sm:px-8 sm:text-left">
          <div>
            <p className="font-serif text-xl text-noir">
              Vous faites partie de l&apos;équipe CARNET ?
            </p>
            <p className="mt-1 text-sm text-marron/75">
              Connectez-vous pour gérer le catalogue, les ventes et les prix.
            </p>
          </div>
          <Link
            to={ADMIN_ROUTES.login}
            className="inline-flex items-center gap-2 bg-noir px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-creme transition-colors hover:bg-terracotta"
          >
            <Lock className="h-4 w-4" />
            <span>Connexion en tant qu&apos;admin</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
