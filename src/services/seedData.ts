import type { CategoryDTO, ProductDTO, StoreSettingsDTO } from "../types";

export const INITIAL_CATEGORIES: CategoryDTO[] = [
  {
    id: "cat-tableaux",
    name: "Tableaux",
    slug: "tableaux",
    description:
      "Œuvres murales façonnées à la main mêlant pigments minéraux des Hautes Terres, fibres de raphia tressées et bois précieux.",
  },
  {
    id: "cat-pots",
    name: "Pots",
    slug: "pots",
    description:
      "Pièces sculpturales en terre cuite fumée et céramique brute, tournées et gravées selon les gestes ancestraux malgaches.",
  },
];

export const INITIAL_SETTINGS: StoreSettingsDTO = {
  id: "singleton",
  whatsappNumber: "+261340000000",
  email: "contact@carnet-madagascar.com",
  qrCodePath: "/images/qr-banque-demo.svg",
  siteTagline: "L'art de Madagascar, chez vous.",
  siteDescription:
    "CARNET réunit des tableaux décoratifs et des pots sculpturaux façonnés à la main par les artisans de la Grande Île. Des matières naturelles, une élégance minérale et des pièces singulières pensées pour sublimer les intérieurs d'ici et d'ailleurs.",
  socialLinks: {
    instagram: "https://instagram.com/carnet.madagascar",
    facebook: "https://facebook.com/carnet.madagascar",
    pinterest: "https://pinterest.com/carnetmadagascar",
  },
  updatedAt: new Date().toISOString(),
};

export const INITIAL_PRODUCTS: ProductDTO[] = [
  {
    id: "prod-terres-imerina",
    name: "Tableau Relief « Terres d'Imerina »",
    slug: "tableau-relief-terres-imerina",
    description:
      "Composition murale contemporaine réalisée à la main dans nos ateliers partenaires d'Antananarivo. Ce tableau marie des enduits d'argile ocre et terracotta extraits des collines de l'Imerina à un tressage subtil de raphia naturel.\n\nChaque relief capte la lumière rasante du jour et apporte une présence minérale, apaisante et singulière à votre intérieur. Encadrement sur mesure en palissandre issu de filières responsables.",
    price: "96 €",
    categoryId: "cat-tableaux",
    category: {
      id: "cat-tableaux",
      name: "Tableaux",
      slug: "tableaux",
    },
    images: ["/images/produit-tableau-1.jpg", "/images/produit-tableau-2.jpg"],
    dimensions: "90 × 120 × 4 cm",
    materials:
      "Pigments minéraux naturels, raphia tressé main, toile de coton épais, cadre en bois massif",
    origin: "Hautes Terres — Antananarivo, Madagascar",
    isFeatured: true,
    isPublished: true,
    isSold: false,
    soldAt: null,
    createdAt: "2026-11-25T09:00:00.000Z",
    updatedAt: "2026-11-25T09:00:00.000Z",
  },
  {
    id: "prod-horizon-indigo",
    name: "Tableau Tissé « Horizon Indigo & Raphia »",
    slug: "tableau-tisse-horizon-indigo-raphia",
    description:
      "Dialogue de textures entre le raphia brut des côtes orientales et une teinture végétale profonde aux nuances charbon et indigo sauvage.\n\nConçue comme une pièce maîtresse d'architecture intérieure, cette œuvre célèbre la patience du geste textile malgache réinterprété dans une écriture résolument minimaliste.",
    price: "84 €",
    categoryId: "cat-tableaux",
    category: {
      id: "cat-tableaux",
      name: "Tableaux",
      slug: "tableaux",
    },
    images: ["/images/produit-tableau-2.jpg", "/images/produit-tableau-1.jpg"],
    dimensions: "80 × 110 × 4 cm",
    materials:
      "Fibres de raphia sélectionnées, pigments végétaux, châssis et cadre bois",
    origin: "Région Atsinanana & Antananarivo, Madagascar",
    isFeatured: true,
    isPublished: true,
    isSold: false,
    soldAt: null,
    createdAt: "2026-11-26T10:00:00.000Z",
    updatedAt: "2026-11-26T10:00:00.000Z",
  },
  {
    id: "prod-pot-ambohimanga",
    name: "Pot Sculptural « Ambohimanga »",
    slug: "pot-sculptural-ambohimanga",
    description:
      "Grand pot décoratif façonné à la main sans tour mécanique, poli au galet de rivière puis fumé selon la tradition céramique des Hautes Terres.\n\nSon col est délicatement incisé de motifs géométriques inspirés de l'art Zafimaniry. Idéal seul sur une console, un socle minéral ou garni de branches séchées.",
    price: "52 €",
    categoryId: "cat-pots",
    category: {
      id: "cat-pots",
      name: "Pots",
      slug: "pots",
    },
    images: ["/images/produit-pot-1.jpg", "/images/produit-pot-2.jpg"],
    dimensions: "Hauteur 42 cm × Diamètre 28 cm",
    materials: "Terre cuite fumée, engobe d'argile naturelle polie au galet",
    origin: "Ambohimanga — Analamanga, Madagascar",
    isFeatured: true,
    isPublished: true,
    isSold: false,
    soldAt: null,
    createdAt: "2026-11-27T11:00:00.000Z",
    updatedAt: "2026-11-27T11:00:00.000Z",
  },
  {
    id: "prod-amphores-sable",
    name: "Duo d'Amphores « Sable du Sud »",
    slug: "duo-amphores-sable-du-sud",
    description:
      "Ensemble harmonieux de deux amphores décoratives aux galbes organiques et à la finition mate veloutée rappelant les dunes dorées du Grand Sud malgache.\n\nLeur silhouette intemporelle s'intègre aussi bien dans un salon contemporain épuré que dans une demeure de caractère.",
    price: "68 €",
    categoryId: "cat-pots",
    category: {
      id: "cat-pots",
      name: "Pots",
      slug: "pots",
    },
    images: ["/images/produit-pot-2.jpg", "/images/produit-pot-1.jpg"],
    dimensions: "Grande : H 48 × Ø 24 cm — Moyenne : H 34 × Ø 20 cm",
    materials: "Argile grès chamottée, patine minérale sable et ocre",
    origin: "Fianarantsoa, Madagascar",
    isFeatured: true,
    isPublished: true,
    isSold: false,
    soldAt: null,
    createdAt: "2026-11-28T14:00:00.000Z",
    updatedAt: "2026-11-28T14:00:00.000Z",
  },
  {
    id: "prod-vase-brouillon",
    name: "Vase Cérémoniel « Vakinankaratra » (Brouillon Atelier)",
    slug: "vase-ceremoniel-vakinankaratra",
    description:
      "Pièce unique actuellement en sortie de cuisson dans notre atelier d'Antsirabe. Ce brouillon illustre le fonctionnement du statut non publié dans l'espace administrateur.",
    price: "58 €",
    categoryId: "cat-pots",
    category: {
      id: "cat-pots",
      name: "Pots",
      slug: "pots",
    },
    images: ["/images/produit-pot-1.jpg"],
    dimensions: "Hauteur 38 cm × Diamètre 25 cm",
    materials: "Terre noire lustrée au graphite naturel",
    origin: "Antsirabe — Vakinankaratra, Madagascar",
    isFeatured: false,
    isPublished: false,
    isSold: false,
    soldAt: null,
    createdAt: "2026-11-29T08:00:00.000Z",
    updatedAt: "2026-11-29T08:00:00.000Z",
  },
];
