import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { formatAriary, parsePrice } from "../lib/price";
import type { CartItem, ProductDTO } from "../types";

const STORAGE_KEY = "carnet.panier.v1";
export const MAX_QUANTITY_PER_ITEM = 99;

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  /** Total des articles dont le prix est connu (en Ariary). */
  total: number;
  totalLabel: string;
  /** Nombre d'articles « prix sur demande », exclus du total. */
  unpricedCount: number;
  addItem: (product: ProductDTO, quantity?: number) => void;
  setQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_QUANTITY_PER_ITEM, Math.max(1, Math.floor(value)));
}

function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CartItem =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as CartItem).productId === "string" &&
          typeof (entry as CartItem).name === "string" &&
          typeof (entry as CartItem).slug === "string"
      )
      .map((entry) => ({
        productId: entry.productId,
        slug: entry.slug,
        name: entry.name,
        price: typeof entry.price === "string" ? entry.price : "",
        image: typeof entry.image === "string" ? entry.image : "",
        categoryName:
          typeof entry.categoryName === "string" ? entry.categoryName : "",
        quantity: clampQuantity(Number(entry.quantity)),
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }): JSX.Element {
  const [items, setItems] = useState<CartItem[]>(loadCart);

  // Persistance locale (le panier survit au rechargement de la page)
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Stockage indisponible (navigation privée, quota) : panier en mémoire seulement
    }
  }, [items]);

  // Synchronisation entre onglets
  useEffect(() => {
    const onStorage = (event: StorageEvent): void => {
      if (event.key === STORAGE_KEY) setItems(loadCart());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const addItem = useCallback((product: ProductDTO, quantity = 1): void => {
    setItems((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: clampQuantity(item.quantity + quantity) }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          image: product.images[0] ?? "",
          categoryName: product.category.name,
          quantity: clampQuantity(quantity),
        },
      ];
    });
  }, []);

  const setQuantity = useCallback((productId: string, quantity: number): void => {
    setItems((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: clampQuantity(quantity) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((productId: string): void => {
    setItems((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback((): void => setItems([]), []);

  const isInCart = useCallback(
    (productId: string): boolean =>
      items.some((item) => item.productId === productId),
    [items]
  );

  const value = useMemo<CartContextValue>(() => {
    let total = 0;
    let unpricedCount = 0;
    let itemCount = 0;
    for (const item of items) {
      itemCount += item.quantity;
      const unit = parsePrice(item.price);
      if (unit === null) unpricedCount += item.quantity;
      else total += unit * item.quantity;
    }
    return {
      items,
      itemCount,
      total,
      totalLabel: formatAriary(total),
      unpricedCount,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
      isInCart,
    };
  }, [items, addItem, setQuantity, removeItem, clearCart, isInCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart doit être utilisé à l'intérieur de <CartProvider>");
  }
  return ctx;
}
