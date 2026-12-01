import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Minus, MessageCircle, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { QRCodeDisplay } from "../../components/public/QRCodeDisplay";
import { MAX_QUANTITY_PER_ITEM, useCart } from "../../context/CartContext";
import { useStoreSettings } from "../../context/StoreContext";
import { formatAriary, parsePrice } from "../../lib/price";
import { buildCartWhatsAppMessage, buildWhatsAppUrl } from "../../lib/whatsapp";

export function CartPage(): JSX.Element {
  const { settings } = useStoreSettings();
  const {
    items,
    itemCount,
    total,
    totalLabel,
    unpricedCount,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart();

  useEffect(() => {
    document.title = "Mon panier — CARNET Art & Peinture";
  }, []);

  if (items.length === 0) {
    return (
      <div className="bg-creme pb-28 pt-20 text-center">
        <div className="mx-auto max-w-md px-5">
          <ShoppingBag
            className="mx-auto h-12 w-12 text-terracotta"
            strokeWidth={1.25}
          />
          <h1 className="mt-6 font-serif text-4xl text-noir">
            Votre panier est vide
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-marron/80">
            Parcourez le catalogue et ajoutez les créations qui vous plaisent.
          </p>
          <Link
            to="/catalogue"
            className="mt-8 inline-flex items-center justify-center bg-marron px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-creme transition-colors hover:bg-noir"
          >
            Découvrir le catalogue
          </Link>
        </div>
      </div>
    );
  }

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildCartWhatsAppMessage(items, totalLabel, unpricedCount > 0)
  );

  return (
    <div className="bg-creme pb-24 pt-10 sm:pt-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
        <span className="text-xs font-semibold uppercase tracking-[0.24em] text-terracotta">
          Votre sélection
        </span>
        <h1 className="mt-2 font-serif text-4xl text-noir sm:text-5xl">
          Mon panier
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Liste des articles */}
          <section className="lg:col-span-8" aria-label="Articles du panier">
            <ul className="divide-y divide-beige border-y border-beige bg-white">
              {items.map((item) => {
                const unit = parsePrice(item.price);
                return (
                  <li
                    key={item.productId}
                    className="flex gap-4 p-4 sm:gap-6 sm:p-6"
                  >
                    <Link
                      to={`/produit/${item.slug}`}
                      className="block h-28 w-24 shrink-0 overflow-hidden bg-beige sm:h-32 sm:w-28"
                    >
                      <img
                        src={item.image || "/images/hero-carnet.jpg"}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] uppercase tracking-[0.16em] text-marron/60">
                            {item.categoryName}
                          </p>
                          <h2 className="font-serif text-xl leading-snug text-noir sm:text-2xl">
                            <Link
                              to={`/produit/${item.slug}`}
                              className="hover:text-terracotta"
                            >
                              {item.name}
                            </Link>
                          </h2>
                          <p className="mt-1 text-sm text-marron/80">
                            {unit !== null ? item.price : "Prix sur demande"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          aria-label={`Retirer ${item.name} du panier`}
                          className="shrink-0 p-2 text-marron/60 transition-colors hover:text-terracotta"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div
                          className="inline-flex items-center border border-marron/25"
                          role="group"
                          aria-label={`Quantité de ${item.name}`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(item.productId, item.quantity - 1)
                            }
                            disabled={item.quantity <= 1}
                            aria-label="Diminuer la quantité"
                            className="p-2.5 text-noir transition-colors hover:bg-beige/50 disabled:opacity-30"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[2.5rem] text-center text-sm font-medium text-noir">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setQuantity(item.productId, item.quantity + 1)
                            }
                            disabled={item.quantity >= MAX_QUANTITY_PER_ITEM}
                            aria-label="Augmenter la quantité"
                            className="p-2.5 text-noir transition-colors hover:bg-beige/50 disabled:opacity-30"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="font-serif text-lg font-semibold text-terracotta">
                          {unit !== null
                            ? formatAriary(unit * item.quantity)
                            : "—"}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-5 flex items-center justify-between text-xs">
              <Link
                to="/catalogue"
                className="font-medium uppercase tracking-[0.14em] text-marron/75 hover:text-noir"
              >
                ← Continuer mes achats
              </Link>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Vider entièrement le panier ?")) clearCart();
                }}
                className="font-medium uppercase tracking-[0.14em] text-marron/75 hover:text-terracotta"
              >
                Vider le panier
              </button>
            </div>
          </section>

          {/* Récapitulatif */}
          <aside className="lg:col-span-4">
            <div className="border border-beige bg-white p-6 lg:sticky lg:top-28">
              <h2 className="font-serif text-2xl text-noir">Récapitulatif</h2>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between text-marron/85">
                  <dt>Articles</dt>
                  <dd>{itemCount}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-beige pt-3">
                  <dt className="font-medium text-noir">Total</dt>
                  <dd className="font-serif text-2xl font-semibold text-terracotta">
                    {totalLabel}
                  </dd>
                </div>
              </dl>
              {unpricedCount > 0 && (
                <p className="mt-3 text-xs leading-relaxed text-marron/70">
                  {unpricedCount} article{unpricedCount > 1 ? "s" : ""} sur
                  demande non inclus{unpricedCount > 1 ? "s" : ""} dans le
                  total : le prix vous sera communiqué par CARNET.
                </p>
              )}
              <p className="mt-3 text-xs leading-relaxed text-marron/70">
                Livraison non incluse, à confirmer avec CARNET.
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-full items-center justify-center gap-3 bg-terracotta px-6 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-terracotta-dark"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Commander sur WhatsApp</span>
              </a>
              <a
                href="#paiement-panier"
                className="mt-3 inline-flex w-full items-center justify-center border border-marron/30 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-noir transition-colors hover:border-marron hover:bg-beige/40"
              >
                Payer par virement / QR Code
              </a>
            </div>
          </aside>
        </div>

        <section id="paiement-panier" className="mt-16 scroll-mt-28 border-t border-beige pt-12">
          <div className="mb-8 max-w-3xl">
            <h2 className="font-serif text-3xl text-noir sm:text-4xl">
              Règlement de votre commande
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-marron/85 sm:text-base">
              Envoyez d'abord votre commande sur WhatsApp pour confirmer la
              disponibilité, puis réglez par virement ou QR Code et transmettez
              votre justificatif.
            </p>
          </div>
          <QRCodeDisplay
            qrCodePath={settings.qrCodePath}
            bankName={settings.bankName}
            bankAccount={settings.bankAccount}
            bankBeneficiary={settings.bankBeneficiary}
            productPrice={total > 0 ? totalLabel : undefined}
          />
        </section>
      </div>
    </div>
  );
}
