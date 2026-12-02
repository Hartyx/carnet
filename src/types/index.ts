export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  pinterest?: string;
  tiktok?: string;
  linkedin?: string;
}

export type AdminRole = "admin" | "super_admin";

export type AdminAccountStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "suspended";

export interface AdminProfileDTO {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  status: AdminAccountStatus;
  emailVerified: boolean;
  approvedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  productCount?: number;
}

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  categoryId: string;
  category: {
    id: string;
    name: string;
    slug: string;
  };
  images: string[];
  dimensions: string;
  materials: string;
  origin: string;
  isFeatured: boolean;
  isPublished: boolean;
  /** Produit vendu : reste visible mais ne peut plus être commandé. */
  isSold: boolean;
  soldAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductFormInput {
  name: string;
  slug?: string;
  description: string;
  price: string;
  /** Catégorie saisie librement (créée automatiquement si elle n'existe pas). */
  categoryName: string;
  images: string[];
  dimensions: string;
  materials: string;
  origin: string;
  isFeatured: boolean;
  isPublished: boolean;
  isSold: boolean;
}

export interface StoreSettingsDTO {
  id: string;
  whatsappNumber: string;
  email: string;
  qrCodePath: string;
  /** Accroche affichée sur l'accueil et le pied de page (modifiable par le Super Admin). */
  siteTagline: string;
  /** Description du site affichée sur l'accueil et le pied de page (modifiable par le Super Admin). */
  siteDescription: string;
  socialLinks: SocialLinks;
  updatedAt: string;
}

export interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  totalCategories: number;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  /** Prix tel que saisi par l'administrateur (ex. « 65 € »). */
  price: string;
  image: string;
  categoryName: string;
  quantity: number;
}

export type ActivityAction =
  | "product_created"
  | "product_updated"
  | "product_deleted"
  | "product_sold"
  | "product_unsold"
  | "settings_updated"
  | "account_registered"
  | "account_created_by_super_admin"
  | "account_approved"
  | "account_rejected"
  | "account_suspended"
  | "account_deleted"
  | "role_changed"
  | "login"
  | "logout";

export type ActivityEntity = "product" | "account" | "settings" | "auth";

export interface ActivityLogDTO {
  id: string;
  createdAt: string;
  actorId: string | null;
  actorEmail: string;
  actorName: string;
  action: ActivityAction;
  entityType: ActivityEntity;
  entityId: string;
  entityLabel: string;
  details: string;
}

export type TransactionType = "sale" | "sale_cancelled";

export interface TransactionDTO {
  id: string;
  createdAt: string;
  type: TransactionType;
  productId: string | null;
  productName: string;
  priceLabel: string;
  amount: number | null;
  actorEmail: string;
  actorName: string;
}
