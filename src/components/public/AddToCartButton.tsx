import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import { useCart } from "../../context/CartContext";
import type { ProductDTO } from "../../types";

interface AddToCartButtonProps {
  product: ProductDTO;
  fullWidth?: boolean;
  compact?: boolean;
}

export function AddToCartButton({
  product,
  fullWidth = false,
  compact = false,
}: AddToCartButtonProps): JSX.Element {
  const { addItem, isInCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = isInCart(product.id);

  useEffect(() => {
    if (!justAdded) return;
    const timer = setTimeout(() => setJustAdded(false), 1800);
    return () => clearTimeout(timer);
  }, [justAdded]);

  if (product.isSold) {
    return (
      <button
        type="button"
        disabled
        className={`inline-flex cursor-not-allowed items-center justify-center gap-2.5 border border-stone-300 bg-stone-100 font-semibold uppercase text-stone-500 ${
          compact
            ? "px-3.5 py-2 text-[11px] tracking-[0.12em]"
            : "px-7 py-3.5 text-xs tracking-[0.16em]"
        } ${fullWidth ? "w-full" : ""}`}
      >
        <span>Vendu</span>
      </button>
    );
  }

  const handleClick = (): void => {
    addItem(product, 1);
    setJustAdded(true);
  };

  const label = justAdded
    ? "Ajouté au panier"
    : inCart
      ? "Ajouter encore"
      : "Ajouter au panier";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-live="polite"
      className={`inline-flex items-center justify-center gap-2.5 border font-semibold uppercase transition-colors ${
        compact
          ? "px-3.5 py-2 text-[11px] tracking-[0.12em]"
          : "px-7 py-3.5 text-xs tracking-[0.16em]"
      } ${fullWidth ? "w-full" : ""} ${
        justAdded
          ? "border-marron bg-marron text-creme"
          : "border-marron/30 bg-white text-noir hover:border-marron hover:bg-beige/40"
      }`}
    >
      {justAdded ? (
        <Check className="h-4 w-4 shrink-0 text-or-light" />
      ) : (
        <ShoppingBag className="h-4 w-4 shrink-0 text-terracotta" />
      )}
      <span>{label}</span>
    </button>
  );
}
