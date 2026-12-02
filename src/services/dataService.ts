import { deleteSupabaseImageIfApplicable } from "../lib/imageOptimizer";
import { formatEuro, parsePrice } from "../lib/price";
import { slugify } from "../lib/slug";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { logActivity, recordTransaction } from "./activityService";
import type {
  CategoryDTO,
  DashboardStats,
  ProductDTO,
  ProductFormInput,
  SocialLinks,
  StoreSettingsDTO,
} from "../types";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from "./seedData";

const LS_CATEGORIES_KEY = "carnet_categories_v2";
const LS_PRODUCTS_KEY = "carnet_products_v2";
const LS_SETTINGS_KEY = "carnet_settings_v2";

function readLocalCategories(): CategoryDTO[] {
  try {
    const raw = localStorage.getItem(LS_CATEGORIES_KEY);
    if (!raw) {
      localStorage.setItem(
        LS_CATEGORIES_KEY,
        JSON.stringify(INITIAL_CATEGORIES)
      );
      return [...INITIAL_CATEGORIES];
    }
    return JSON.parse(raw) as CategoryDTO[];
  } catch {
    return [...INITIAL_CATEGORIES];
  }
}

function normalizeLocalProduct(p: ProductDTO): ProductDTO {
  // Anciens prix en Ariary : conversion automatique en euros
  const parsed = /\bar\b/i.test(p.price ?? "") ? parsePrice(p.price) : null;
  return {
    ...p,
    price: parsed !== null ? formatEuro(parsed) : p.price,
    isSold: Boolean(p.isSold),
    soldAt: p.soldAt ?? null,
  };
}

function readLocalProducts(): ProductDTO[] {
  try {
    const raw = localStorage.getItem(LS_PRODUCTS_KEY);
    if (!raw) {
      localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(INITIAL_PRODUCTS));
      return INITIAL_PRODUCTS.map(normalizeLocalProduct);
    }
    return (JSON.parse(raw) as ProductDTO[]).map(normalizeLocalProduct);
  } catch {
    return INITIAL_PRODUCTS.map(normalizeLocalProduct);
  }
}

function writeLocalCategories(items: CategoryDTO[]): void {
  localStorage.setItem(LS_CATEGORIES_KEY, JSON.stringify(items));
}

/**
 * Catégorie en champ libre : retrouve la catégorie du même nom (insensible à la casse
 * et aux accents) ou la crée automatiquement.
 */
async function resolveCategoryByName(rawName: string): Promise<CategoryDTO> {
  const name = rawName.trim().replace(/\s+/g, " ");
  if (!name) throw new Error("Veuillez saisir une catégorie.");
  const slug = slugify(name) || "collection";

  if (isSupabaseConfigured && supabase) {
    const { data: existing } = await supabase
      .from("categories")
      .select("id, name, slug, description")
      .eq("slug", slug)
      .maybeSingle();
    if (existing) {
      return {
        id: String(existing.id),
        name: String(existing.name),
        slug: String(existing.slug),
        description: String(existing.description ?? ""),
      };
    }
    const { data: created, error } = await supabase
      .from("categories")
      .insert({ name, slug, description: "" })
      .select("id, name, slug, description")
      .single();
    if (error || !created) {
      throw new Error(error?.message ?? "Impossible de créer la catégorie.");
    }
    return {
      id: String(created.id),
      name: String(created.name),
      slug: String(created.slug),
      description: String(created.description ?? ""),
    };
  }

  const all = readLocalCategories();
  const found = all.find((c) => c.slug === slug);
  if (found) return found;
  const created: CategoryDTO = {
    id: `cat-${slug}-${Date.now()}`,
    name,
    slug,
    description: "",
  };
  writeLocalCategories([...all, created]);
  return created;
}

function writeLocalProducts(items: ProductDTO[]): void {
  localStorage.setItem(LS_PRODUCTS_KEY, JSON.stringify(items));
}

function readLocalSettings(): StoreSettingsDTO {
  try {
    const raw = localStorage.getItem(LS_SETTINGS_KEY);
    if (!raw) {
      localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(INITIAL_SETTINGS));
      return { ...INITIAL_SETTINGS };
    }
    return { ...INITIAL_SETTINGS, ...(JSON.parse(raw) as StoreSettingsDTO) };
  } catch {
    return { ...INITIAL_SETTINGS };
  }
}

function writeLocalSettings(settings: StoreSettingsDTO): void {
  localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
}

interface SupabaseProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string | null;
  category_id: string;
  images: string[] | null;
  dimensions: string;
  materials: string;
  origin: string;
  is_featured?: boolean | null;
  is_published: boolean;
  is_sold?: boolean | null;
  sold_at?: string | null;
  created_at: string;
  updated_at: string;
  categories?:
    | { id: string; name: string; slug: string }
    | Array<{ id: string; name: string; slug: string }>
    | null;
}

const PRODUCT_SELECT =
  "id, name, slug, description, price, category_id, images, dimensions, materials, origin, is_featured, is_published, is_sold, sold_at, created_at, updated_at, categories(id, name, slug)";

function mapSupabaseProduct(row: SupabaseProductRow): ProductDTO {
  const catObj = Array.isArray(row.categories)
    ? row.categories[0]
    : row.categories;

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    price: row.price ?? "",
    categoryId: row.category_id,
    category: catObj ?? {
      id: row.category_id,
      name: "Collection",
      slug: "collection",
    },
    images: Array.isArray(row.images) ? row.images : [],
    dimensions: row.dimensions,
    materials: row.materials,
    origin: row.origin,
    isFeatured: Boolean(row.is_featured),
    isPublished: row.is_published,
    isSold: Boolean(row.is_sold),
    soldAt: row.sold_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function parseSocialLinks(raw: unknown): SocialLinks {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const rec = raw as Record<string, unknown>;
  const pick = (k: string): string | undefined =>
    typeof rec[k] === "string" && (rec[k] as string).trim()
      ? (rec[k] as string).trim()
      : undefined;

  return {
    instagram: pick("instagram"),
    facebook: pick("facebook"),
    pinterest: pick("pinterest"),
    tiktok: pick("tiktok"),
    linkedin: pick("linkedin"),
  };
}

export async function listPublicCategories(
  onlyPublishedCounts = true
): Promise<CategoryDTO[]> {
  if (isSupabaseConfigured && supabase) {
    const { data: catRows, error } = await supabase
      .from("categories")
      .select("id, name, slug, description")
      .order("name", { ascending: true });

    if (error) throw new Error(error.message);

    let prodQuery = supabase
      .from("products")
      .select("category_id, is_published");
    if (onlyPublishedCounts) {
      prodQuery = prodQuery.eq("is_published", true);
    }
    const { data: prodRows } = await prodQuery;

    const counts = new Map<string, number>();
    for (const p of prodRows ?? []) {
      const cid = String((p as { category_id: string }).category_id);
      counts.set(cid, (counts.get(cid) ?? 0) + 1);
    }

    return (catRows ?? [])
      .map((c) => ({
        id: String(c.id),
        name: String(c.name),
        slug: String(c.slug),
        description: String(c.description ?? ""),
        productCount: counts.get(String(c.id)) ?? 0,
      }))
      .filter((c) => !onlyPublishedCounts || (c.productCount ?? 0) > 0);
  }

  const categories = readLocalCategories();
  const products = readLocalProducts();
  return categories
    .map((cat) => ({
      ...cat,
      productCount: products.filter(
        (p) =>
          p.categoryId === cat.id && (onlyPublishedCounts ? p.isPublished : true)
      ).length,
    }))
    .filter((c) => !onlyPublishedCounts || (c.productCount ?? 0) > 0);
}

export async function listPublishedProducts(
  categorySlug?: string
): Promise<ProductDTO[]> {
  if (isSupabaseConfigured && supabase) {
    let categoryFilterId: string | null = null;
    if (categorySlug) {
      const { data: foundCat } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", categorySlug)
        .maybeSingle();
      if (!foundCat) return [];
      categoryFilterId = String(foundCat.id);
    }

    let query = supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (categoryFilterId) {
      query = query.eq("category_id", categoryFilterId);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as SupabaseProductRow[]).map(
      mapSupabaseProduct
    );
  }

  return readLocalProducts()
    .filter(
      (p) =>
        p.isPublished &&
        (categorySlug ? p.category.slug === categorySlug : true)
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listFeaturedProducts(limit = 4): Promise<ProductDTO[]> {
  const published = await listPublishedProducts();
  const featured = published.filter((p) => p.isFeatured);
  if (featured.length >= limit) {
    return featured.slice(0, limit);
  }
  const rest = published.filter((p) => !p.isFeatured);
  return [...featured, ...rest].slice(0, limit);
}

export async function getPublishedProductBySlug(
  slug: string
): Promise<ProductDTO | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) return null;
    return mapSupabaseProduct(data as unknown as SupabaseProductRow);
  }

  return (
    readLocalProducts().find((p) => p.slug === slug && p.isPublished) ?? null
  );
}

export async function listSimilarProducts(
  categoryId: string,
  excludeProductId: string,
  limit = 3
): Promise<ProductDTO[]> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("is_published", true)
      .eq("category_id", categoryId)
      .neq("id", excludeProductId)
      .order("created_at", { ascending: false })
      .limit(limit);

    return ((data ?? []) as unknown as SupabaseProductRow[]).map(
      mapSupabaseProduct
    );
  }

  return readLocalProducts()
    .filter(
      (p) =>
        p.isPublished && p.categoryId === categoryId && p.id !== excludeProductId
    )
    .slice(0, limit);
}

export async function listAdminProducts(): Promise<ProductDTO[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .order("updated_at", { ascending: false });

    if (error) throw new Error(error.message);
    return ((data ?? []) as unknown as SupabaseProductRow[]).map(
      mapSupabaseProduct
    );
  }

  return readLocalProducts().sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
}

export async function getAdminProductById(
  id: string
): Promise<ProductDTO | null> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return null;
    return mapSupabaseProduct(data as unknown as SupabaseProductRow);
  }

  return readLocalProducts().find((p) => p.id === id) ?? null;
}

async function resolveUniqueProductSlug(
  rawSlugOrName: string,
  excludeId?: string
): Promise<string> {
  const base = slugify(rawSlugOrName) || "creation-carnet";
  let candidate = base;
  let counter = 2;

  if (isSupabaseConfigured && supabase) {
    while (true) {
      const { data } = await supabase
        .from("products")
        .select("id")
        .eq("slug", candidate)
        .maybeSingle();
      if (!data || String(data.id) === excludeId) return candidate;
      candidate = `${base}-${counter}`;
      counter += 1;
    }
  }

  const all = readLocalProducts();
  while (all.some((p) => p.slug === candidate && p.id !== excludeId)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export async function createProduct(
  input: ProductFormInput
): Promise<ProductDTO> {
  const slug = await resolveUniqueProductSlug(input.slug || input.name);
  const cat = await resolveCategoryByName(input.categoryName);
  const now = new Date().toISOString();
  const soldAt = input.isSold ? now : null;

  let created: ProductDTO;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("products")
      .insert({
        name: input.name.trim(),
        slug,
        description: input.description.trim(),
        price: input.price.trim(),
        category_id: cat.id,
        images: input.images,
        dimensions: input.dimensions.trim(),
        materials: input.materials.trim(),
        origin: input.origin.trim(),
        is_featured: input.isFeatured,
        is_published: input.isPublished,
        is_sold: input.isSold,
        sold_at: soldAt,
      })
      .select(PRODUCT_SELECT)
      .single();

    if (error || !data) {
      throw new Error(
        error?.message ?? "Erreur lors de la création du produit."
      );
    }
    created = mapSupabaseProduct(data as unknown as SupabaseProductRow);
  } else {
    created = {
      id: `prod-${Date.now()}`,
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      price: input.price.trim(),
      categoryId: cat.id,
      category: { id: cat.id, name: cat.name, slug: cat.slug },
      images: input.images,
      dimensions: input.dimensions.trim(),
      materials: input.materials.trim(),
      origin: input.origin.trim(),
      isFeatured: input.isFeatured,
      isPublished: input.isPublished,
      isSold: input.isSold,
      soldAt,
      createdAt: now,
      updatedAt: now,
    };
    writeLocalProducts([created, ...readLocalProducts()]);
  }

  await logActivity({
    action: "product_created",
    entityType: "product",
    entityId: created.id,
    entityLabel: created.name,
    details: `Catégorie : ${created.category.name} • Prix : ${created.price || "sur demande"} • ${created.isPublished ? "Publié" : "Brouillon"}`,
  });
  if (created.isSold) {
    await recordTransaction({
      type: "sale",
      productId: created.id,
      productName: created.name,
      priceLabel: created.price,
    });
    await logActivity({
      action: "product_sold",
      entityType: "product",
      entityId: created.id,
      entityLabel: created.name,
      details: `Marqué comme vendu à la création • Prix : ${created.price || "sur demande"}`,
    });
  }
  return created;
}

function describeChanges(prev: ProductDTO, next: ProductDTO): string {
  const changes: string[] = [];
  if (prev.name !== next.name) changes.push(`nom (« ${prev.name} » → « ${next.name} »)`);
  if (prev.price !== next.price)
    changes.push(`prix (${prev.price || "—"} → ${next.price || "—"})`);
  if (prev.category.name !== next.category.name)
    changes.push(`catégorie (${prev.category.name} → ${next.category.name})`);
  if (prev.description !== next.description) changes.push("description");
  if (prev.dimensions !== next.dimensions) changes.push("dimensions");
  if (prev.materials !== next.materials) changes.push("matériaux");
  if (prev.origin !== next.origin) changes.push("origine");
  if (JSON.stringify(prev.images) !== JSON.stringify(next.images))
    changes.push("photos");
  if (prev.isPublished !== next.isPublished)
    changes.push(next.isPublished ? "publié" : "repassé en brouillon");
  if (prev.isFeatured !== next.isFeatured)
    changes.push(next.isFeatured ? "mis en avant" : "retiré de l'accueil");
  return changes.length ? `Modifié : ${changes.join(", ")}` : "Enregistré sans changement";
}

export async function updateProduct(
  id: string,
  input: ProductFormInput
): Promise<ProductDTO> {
  const previous = await getAdminProductById(id);
  if (!previous) throw new Error("Produit introuvable.");

  const desiredSlug = input.slug?.trim() || input.name.trim();
  const slug =
    previous.slug !== slugify(desiredSlug)
      ? await resolveUniqueProductSlug(desiredSlug, id)
      : previous.slug;
  const cat = await resolveCategoryByName(input.categoryName);

  const removedImages = previous.images.filter(
    (url) => !input.images.includes(url)
  );

  const nowIso = new Date().toISOString();
  const soldAt = input.isSold ? previous.soldAt ?? nowIso : null;

  let updated: ProductDTO;

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("products")
      .update({
        name: input.name.trim(),
        slug,
        description: input.description.trim(),
        price: input.price.trim(),
        category_id: cat.id,
        images: input.images,
        dimensions: input.dimensions.trim(),
        materials: input.materials.trim(),
        origin: input.origin.trim(),
        is_featured: input.isFeatured,
        is_published: input.isPublished,
        is_sold: input.isSold,
        sold_at: soldAt,
      })
      .eq("id", id)
      .select(PRODUCT_SELECT)
      .single();

    if (error || !data) {
      throw new Error(error?.message ?? "Erreur lors de la mise à jour.");
    }

    await Promise.allSettled(
      removedImages.map((url) => deleteSupabaseImageIfApplicable(url))
    );

    updated = mapSupabaseProduct(data as unknown as SupabaseProductRow);
  } else {
    updated = {
      ...previous,
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      price: input.price.trim(),
      categoryId: cat.id,
      category: { id: cat.id, name: cat.name, slug: cat.slug },
      images: input.images,
      dimensions: input.dimensions.trim(),
      materials: input.materials.trim(),
      origin: input.origin.trim(),
      isFeatured: input.isFeatured,
      isPublished: input.isPublished,
      isSold: input.isSold,
      soldAt,
      updatedAt: nowIso,
    };
    writeLocalProducts(
      readLocalProducts().map((p) => (p.id === id ? updated : p))
    );
  }

  await logActivity({
    action: "product_updated",
    entityType: "product",
    entityId: id,
    entityLabel: updated.name,
    details: describeChanges(previous, updated),
  });

  if (!previous.isSold && updated.isSold) {
    await recordTransaction({
      type: "sale",
      productId: id,
      productName: updated.name,
      priceLabel: updated.price,
    });
    await logActivity({
      action: "product_sold",
      entityType: "product",
      entityId: id,
      entityLabel: updated.name,
      details: `Marqué comme vendu • Prix : ${updated.price || "sur demande"}`,
    });
  } else if (previous.isSold && !updated.isSold) {
    await recordTransaction({
      type: "sale_cancelled",
      productId: id,
      productName: updated.name,
      priceLabel: updated.price,
    });
    await logActivity({
      action: "product_unsold",
      entityType: "product",
      entityId: id,
      entityLabel: updated.name,
      details: "Vente annulée : le produit est de nouveau disponible",
    });
  }

  return updated;
}

export async function deleteProduct(id: string): Promise<void> {
  const existing = await getAdminProductById(id);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) throw new Error(error.message);
    if (existing) {
      await Promise.allSettled(
        existing.images.map((url) => deleteSupabaseImageIfApplicable(url))
      );
    }
  } else {
    writeLocalProducts(readLocalProducts().filter((p) => p.id !== id));
  }

  await logActivity({
    action: "product_deleted",
    entityType: "product",
    entityId: id,
    entityLabel: existing?.name ?? "Produit supprimé",
    details: existing
      ? `Catégorie : ${existing.category.name} • Prix : ${existing.price || "sur demande"}`
      : "",
  });
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const [products, categories] = await Promise.all([
    listAdminProducts(),
    listPublicCategories(false),
  ]);
  const published = products.filter((p) => p.isPublished).length;
  return {
    totalProducts: products.length,
    publishedProducts: published,
    draftProducts: products.length - published,
    totalCategories: categories.length,
  };
}

export async function fetchStoreSettings(): Promise<StoreSettingsDTO> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", "singleton")
      .maybeSingle();

    if (!error && data) {
      return {
        id: String(data.id),
        whatsappNumber: String(
          data.whatsapp_number ?? INITIAL_SETTINGS.whatsappNumber
        ),
        email: String(data.email ?? INITIAL_SETTINGS.email),
        qrCodePath: String(data.qr_code_path ?? ""),
        siteTagline: String(data.site_tagline || INITIAL_SETTINGS.siteTagline),
        siteDescription: String(
          data.site_description || INITIAL_SETTINGS.siteDescription
        ),
        socialLinks: parseSocialLinks(data.social_links),
        updatedAt: String(data.updated_at ?? new Date().toISOString()),
      };
    }
    return { ...INITIAL_SETTINGS };
  }

  return readLocalSettings();
}

export async function updateStoreSettings(
  next: Omit<
    StoreSettingsDTO,
    "id" | "updatedAt" | "siteTagline" | "siteDescription"
  >
): Promise<StoreSettingsDTO> {
  const previous = await fetchStoreSettings();

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("store_settings")
      .upsert({
        id: "singleton",
        whatsapp_number: next.whatsappNumber.trim(),
        email: next.email.trim(),
        qr_code_path: next.qrCodePath.trim(),
        social_links: next.socialLinks,
      })
      .select("*")
      .single();

    if (error || !data) {
      throw new Error(
        error?.message ?? "Impossible d'enregistrer les paramètres."
      );
    }

    if (previous.qrCodePath && previous.qrCodePath !== next.qrCodePath) {
      await deleteSupabaseImageIfApplicable(previous.qrCodePath);
    }

    await logActivity({
      action: "settings_updated",
      entityType: "settings",
      entityId: "singleton",
      entityLabel: "Paramètres de la boutique",
      details: "Coordonnées, banque, QR code ou réseaux sociaux modifiés",
    });

    return {
      id: "singleton",
      whatsappNumber: String(data.whatsapp_number),
      email: String(data.email),
      qrCodePath: String(data.qr_code_path ?? ""),
      siteTagline: String(data.site_tagline || INITIAL_SETTINGS.siteTagline),
      siteDescription: String(
        data.site_description || INITIAL_SETTINGS.siteDescription
      ),
      socialLinks: parseSocialLinks(data.social_links),
      updatedAt: String(data.updated_at),
    };
  }

  const updated: StoreSettingsDTO = {
    ...previous,
    ...next,
    id: "singleton",
    updatedAt: new Date().toISOString(),
  };
  writeLocalSettings(updated);
  await logActivity({
    action: "settings_updated",
    entityType: "settings",
    entityId: "singleton",
    entityLabel: "Paramètres de la boutique",
    details: "Coordonnées, banque, QR code ou réseaux sociaux modifiés",
  });
  return updated;
}

/** Description du site : réservée au Super Admin (contrôlé aussi côté base de données). */
export async function updateSiteContent(input: {
  siteTagline: string;
  siteDescription: string;
}): Promise<StoreSettingsDTO> {
  const siteTagline = input.siteTagline.trim();
  const siteDescription = input.siteDescription.trim();
  if (siteTagline.length < 3) {
    throw new Error("L'accroche doit contenir au moins 3 caractères.");
  }
  if (siteDescription.length < 20) {
    throw new Error("La description du site doit contenir au moins 20 caractères.");
  }

  const previous = await fetchStoreSettings();
  let result: StoreSettingsDTO;

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("store_settings").upsert({
      id: "singleton",
      site_tagline: siteTagline,
      site_description: siteDescription,
    });
    if (error) throw new Error(error.message);
    result = { ...previous, siteTagline, siteDescription };
  } else {
    result = {
      ...previous,
      siteTagline,
      siteDescription,
      updatedAt: new Date().toISOString(),
    };
    writeLocalSettings(result);
  }

  await logActivity({
    action: "settings_updated",
    entityType: "settings",
    entityId: "singleton",
    entityLabel: "Description du site",
    details: "Accroche et description du site modifiées par le Super Admin",
  });
  return result;
}
