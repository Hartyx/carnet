import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { ProductDTO } from "../../types";
import { AddToCartButton } from "./AddToCartButton";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps): JSX.Element {
  const coverImage = product.images[0] || "/images/hero-carnet.jpg";
  const hasPrice = Boolean(product.price && product.price.trim().length > 0);

  return (
    <article className="group flex h-full flex-col bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial">
      <Link
        to={`/produit/${product.slug}`}
        className="relative block aspect-[4/5] w-full overflow-hidden bg-beige"
        aria-label={`Voir ${product.name} et acheter`}
      >
        <img
          src={coverImage}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
            product.isSold ? "opacity-70 grayscale-[40%]" : ""
          }`}
        />
        {product.isSold && (
          <span className="absolute right-4 top-4 bg-noir px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-creme">
            Vendu
          </span>
        )}
        <span className="absolute left-4 top-4 bg-creme/95 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.16em] text-marron backdrop-blur-sm">
          {product.category.name}
        </span>
        <span className="absolute bottom-4 right-4 bg-noir/85 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-creme opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
          Voir &amp; Acheter →
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <h3 className="font-serif text-2xl font-normal leading-snug text-noir transition-colors group-hover:text-terracotta">
            <Link to={`/produit/${product.slug}`}>{product.name}</Link>
          </h3>

          {/* Prix affiché avec élégance */}
          <p className="mt-2 font-serif text-lg font-semibold text-terracotta">
            {product.isSold ? (
              <span className="text-marron/60">
                Vendu{hasPrice ? ` — ${product.price}` : ""}
              </span>
            ) : hasPrice ? (
              product.price
            ) : (
              "Prix sur demande"
            )}
          </p>

          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-marron/80">
            {product.description}
          </p>
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-beige/70 pt-4">
          <span className="truncate pr-2 text-xs text-marron/65">
            {product.origin}
          </span>
          <Link
            to={`/produit/${product.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-terracotta transition-colors hover:text-noir"
          >
            <span>Découvrir</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-4">
          <AddToCartButton product={product} fullWidth compact />
        </div>
      </div>
    </article>
  );
}
