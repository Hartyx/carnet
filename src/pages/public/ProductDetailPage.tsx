import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ChevronRight,
  Layers,
  MapPin,
  QrCode,
  Ruler,
} from "lucide-react";
import { ProductGallery } from "../../components/public/ProductGallery";
import { ProductCard } from "../../components/public/ProductCard";
import { AddToCartButton } from "../../components/public/AddToCartButton";
import { WhatsAppButton } from "../../components/public/WhatsAppButton";
import { QRCodeDisplay } from "../../components/public/QRCodeDisplay";
import { useStoreSettings } from "../../context/StoreContext";
import {
  getPublishedProductBySlug,
  listSimilarProducts,
} from "../../services/dataService";
import type { ProductDTO } from "../../types";
import { NotFoundPage } from "./NotFoundPage";

export function ProductDetailPage(): JSX.Element {
  const { slug } = useParams<{ slug: string }>();
  const { settings } = useStoreSettings();

  const [product, setProduct] = useState<ProductDTO | null>(null);
  const [similarProducts, setSimilarProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }

    setLoading(true);
    void getPublishedProductBySlug(slug).then(async (found) => {
      setProduct(found);
      if (found) {
        document.title = `${found.name} — CARNET`;
        const similar = await listSimilarProducts(found.categoryId, found.id, 3);
        setSimilarProducts(similar);
      }
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="bg-creme py-28 text-center text-sm text-marron/75">
        Chargement de la création...
      </div>
    );
  }

  if (!product) {
    return <NotFoundPage />;
  }

  const hasPrice = Boolean(product.price && product.price.trim().length > 0);

  return (
    <div className="bg-creme pb-24 pt-8 sm:pt-12">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Fil d'Ariane */}
        <nav
          aria-label="Fil d'Ariane"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-marron/70"
        >
          <Link to="/" className="hover:text-noir">
            Accueil
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/catalogue" className="hover:text-noir">
            Catalogue
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link
            to={`/catalogue?categorie=${encodeURIComponent(product.category.slug)}`}
            className="hover:text-noir"
          >
            {product.category.name}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-noir">{product.name}</span>
        </nav>

        {/* Galerie Photo + Description + Prix */}
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <ProductGallery
              images={product.images}
              productName={product.name}
            />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <span className="inline-block bg-beige/70 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-marron">
                {product.category.name}
              </span>

              <h1 className="mt-4 font-serif text-3xl leading-tight text-noir sm:text-4xl lg:text-[2.6rem]">
                {product.name}
              </h1>

              {/* Prix de la création */}
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-serif text-2xl font-semibold text-terracotta sm:text-3xl">
                  {hasPrice ? product.price : "Prix sur demande"}
                </span>
                {product.isSold && (
                  <span className="bg-noir px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-creme">
                    Vendu
                  </span>
                )}
              </div>

              <div className="mt-6 space-y-4 text-base leading-relaxed text-marron/90">
                {product.description
                  .split("\n")
                  .filter(Boolean)
                  .map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
              </div>

              {/* Caractéristiques */}
              <dl className="mt-8 divide-y divide-beige border-y border-beige">
                {product.dimensions && (
                  <div className="flex items-start justify-between gap-4 py-4 text-sm">
                    <dt className="inline-flex items-center gap-2 font-medium text-marron/75">
                      <Ruler className="h-4 w-4 text-terracotta" />
                      <span>Dimensions</span>
                    </dt>
                    <dd className="text-right font-medium text-noir">
                      {product.dimensions}
                    </dd>
                  </div>
                )}

                {product.materials && (
                  <div className="flex items-start justify-between gap-4 py-4 text-sm">
                    <dt className="inline-flex items-center gap-2 font-medium text-marron/75">
                      <Layers className="h-4 w-4 text-terracotta" />
                      <span>Matériaux</span>
                    </dt>
                    <dd className="max-w-xs text-right font-medium text-noir">
                      {product.materials}
                    </dd>
                  </div>
                )}

                <div className="flex items-start justify-between gap-4 py-4 text-sm">
                  <dt className="inline-flex items-center gap-2 font-medium text-marron/75">
                    <MapPin className="h-4 w-4 text-terracotta" />
                    <span>Origine</span>
                  </dt>
                  <dd className="text-right font-medium text-noir">
                    {product.origin}
                  </dd>
                </div>
              </dl>

              {/* Actions d'achat direct */}
              {product.isSold ? (
                <div className="mt-8 border border-stone-300 bg-stone-100 p-5 text-sm leading-relaxed text-marron/85">
                  <p className="font-semibold text-noir">
                    Cette création a déjà trouvé son foyer.
                  </p>
                  <p className="mt-1">
                    Elle n&apos;est plus disponible. Découvrez nos autres pièces
                    ou contactez-nous pour une création similaire.
                  </p>
                </div>
              ) : (
                <div className="mt-8 space-y-3">
                  <AddToCartButton product={product} fullWidth />
                  <WhatsAppButton
                    whatsappNumber={settings.whatsappNumber}
                    productName={product.name}
                    productPrice={product.price}
                    fullWidth
                  />

                  <a
                    href="#section-achat-qrcode"
                    className="inline-flex w-full items-center justify-center gap-2.5 border border-marron/30 bg-white px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-noir transition-colors hover:border-marron hover:bg-beige/40"
                  >
                    <QrCode className="h-4 w-4 text-terracotta" />
                    <span>Voir le QR Code de paiement ci-dessous</span>
                  </a>
                </div>
              )}

              <div className="mt-8">
                <Link
                  to="/catalogue"
                  className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-marron/75 transition-colors hover:text-noir"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Retour au catalogue</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION QR CODE & PAIEMENT DIRECTEMENT EN BAS DE LA PHOTO ET DE LA DESCRIPTION */}
        {!product.isSold && (
        <section
          id="section-achat-qrcode"
          className="mt-16 scroll-mt-28 border-t border-beige pt-14"
        >
          <div className="mb-8 max-w-3xl">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
              Acheter cette création • {product.name}
            </span>
            <h2 className="mt-2 font-serif text-3xl text-noir sm:text-4xl">
              QR Code de paiement &amp; coordonnées bancaires
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-marron/85 sm:text-base">
              Pour acquérir <strong>« {product.name} »</strong>
              {hasPrice ? ` (${product.price})` : ""}, scannez le QR Code
              bancaire ci-dessous depuis votre application bancaire mobile (ou
              utilisez les coordonnées de virement), puis envoyez votre
              confirmation sur WhatsApp pour organiser la livraison.
            </p>
          </div>

          <QRCodeDisplay
            qrCodePath={settings.qrCodePath}
            bankName={settings.bankName}
            bankAccount={settings.bankAccount}
            bankBeneficiary={settings.bankBeneficiary}
            productPrice={product.price}
          />
        </section>
        )}

        {/* Créations similaires */}
        {similarProducts.length > 0 && (
          <section className="mt-24 border-t border-beige pt-16">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-terracotta">
                  Dans le même esprit
                </span>
                <h2 className="mt-2 font-serif text-3xl text-noir">
                  Autres pièces de la collection
                </h2>
              </div>
              <Link
                to={`/catalogue?categorie=${encodeURIComponent(product.category.slug)}`}
                className="hidden text-xs font-semibold uppercase tracking-[0.16em] text-marron hover:text-terracotta sm:inline-block"
              >
                Voir toute la catégorie
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {similarProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
