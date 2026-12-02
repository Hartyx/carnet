import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Save,
  ShoppingBag,
  Trash2,
  Undo2,
} from "lucide-react";
import { ImageUploader } from "../../components/admin/ImageUploader";
import { ConfirmDialog } from "../../components/admin/ConfirmDialog";
import { ADMIN_ROUTES } from "../../lib/routes";
import { normalizeEuroInput, priceToInputValue } from "../../lib/price";
import { generateSlug } from "../../lib/slug";
import {
  createProduct,
  deleteProduct,
  getAdminProductById,
  listPublicCategories,
  updateProduct,
} from "../../services/dataService";
import type { CategoryDTO } from "../../types";

export function AdminProductFormPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [price, setPrice] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [sold, setSold] = useState(false);
  const [description, setDescription] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [materials, setMaterials] = useState("");
  const [origin, setOrigin] = useState("Fait main à Madagascar");
  const [images, setImages] = useState<string[]>([]);
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    document.title = isEditMode
      ? "Modifier le produit — Administration CARNET"
      : "Ajouter un produit — Administration CARNET";

    void (async () => {
      const cats = await listPublicCategories(false);
      setCategories(cats);

      if (isEditMode && id) {
        const existing = await getAdminProductById(id);
        if (!existing) {
          setFeedback({
            type: "error",
            text: "Ce produit est introuvable.",
          });
        } else {
          setName(existing.name);
          setSlug(existing.slug);
          setSlugManuallyEdited(true);
          setPrice(priceToInputValue(existing.price));
          setCategoryName(existing.category.name);
          setSold(existing.isSold);
          setDescription(existing.description);
          setDimensions(existing.dimensions ?? "");
          setMaterials(existing.materials ?? "");
          setOrigin(existing.origin);
          setImages(existing.images);
          setFeatured(existing.isFeatured);
          setPublished(existing.isPublished);
        }
      }

      setLoadingInitial(false);
    })();
  }, [id, isEditMode]);

  const handleNameChange = (value: string): void => {
    setName(value);
    if (!slugManuallyEdited) {
      setSlug(generateSlug(value));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setFeedback(null);

    if (name.trim().length < 2) {
      setFeedback({
        type: "error",
        text: "Veuillez saisir un nom de produit valide.",
      });
      return;
    }

    const normalizedPrice = normalizeEuroInput(price);
    if (normalizedPrice === null) {
      setFeedback({
        type: "error",
        text: "Le prix doit être un montant en euros (ex. : 65 ou 65,50).",
      });
      return;
    }

    if (categoryName.trim().length < 2) {
      setFeedback({
        type: "error",
        text: "Veuillez saisir une catégorie (champ libre, ex. : Tableaux, Pots, Bijoux...).",
      });
      return;
    }

    if (description.trim().length < 10) {
      setFeedback({
        type: "error",
        text: "La description doit contenir au moins 10 caractères.",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || generateSlug(name),
        price: normalizedPrice,
        description: description.trim(),
        dimensions: dimensions.trim(),
        materials: materials.trim(),
        origin: origin.trim() || "Fait main à Madagascar",
        categoryName: categoryName.trim(),
        images,
        isFeatured: featured,
        isPublished: published,
        isSold: sold,
      };

      if (isEditMode && id) {
        const updated = await updateProduct(id, payload);
        setSlug(updated.slug);
        setFeedback({
          type: "success",
          text: "Les modifications ont bien été enregistrées.",
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        await createProduct(payload);
        navigate(ADMIN_ROUTES.products, { replace: true });
      }
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Une erreur est survenue lors de l'enregistrement.",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteProduct(id);
      navigate(ADMIN_ROUTES.products, { replace: true });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Impossible de supprimer ce produit.",
      });
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="h-7 w-7 animate-spin text-terracotta" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to={ADMIN_ROUTES.products}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-marron/75 hover:text-noir"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Retour à la liste des produits</span>
          </Link>
          <h1 className="mt-2 font-serif text-3xl text-noir sm:text-4xl">
            {isEditMode ? `Modifier « ${name} »` : "Ajouter un nouveau produit"}
          </h1>
        </div>

        {isEditMode && (
          <button
            type="button"
            onClick={() => setConfirmDeleteOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700 hover:bg-red-600 hover:text-white"
          >
            <Trash2 className="h-4 w-4" />
            <span>Supprimer</span>
          </button>
        )}
      </div>

      {feedback && (
        <div
          role="alert"
          className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-8">
        {/* 1. Photos */}
        <section className="rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-serif text-2xl text-noir">
            1. Photographies du produit
          </h2>
          <p className="mt-1 text-xs text-marron/75">
            Téléversez une ou plusieurs photos nettes et lumineuses.
          </p>

          <div className="mt-5">
            <ImageUploader images={images} onChange={setImages} />
          </div>
        </section>

        {/* 2. Informations principales + PRIX MANUEL */}
        <section className="space-y-5 rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-serif text-2xl text-noir">
            2. Informations, Prix &amp; Description
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="name"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Nom de la création *
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ex. : Terre des Hautes Terres"
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            {/* CHAMP PRIX SAISI MANUELLEMENT PAR L'ADMIN */}
            <div>
              <label
                htmlFor="price"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Prix en euros (€)
              </label>
              <div className="relative mt-2">
                <input
                  id="price"
                  type="text"
                  inputMode="decimal"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="Ex. : 65 ou 65,50"
                  className="w-full rounded-lg border border-beige bg-creme/30 py-3 pl-4 pr-10 text-sm font-medium text-noir focus:border-terracotta focus:bg-white focus:outline-none"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-marron">
                  €
                </span>
              </div>
              <p className="mt-1 text-[11px] text-marron/65">
                Montant en euros, affiché sur le catalogue public et la fiche
                produit (laissez vide pour afficher « Prix sur demande »).
              </p>
            </div>

            <div>
              <label
                htmlFor="category"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Catégorie *
              </label>
              <input
                id="category"
                type="text"
                required
                list="category-suggestions"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="Saisissez librement : Tableaux, Pots, Bijoux..."
                autoComplete="off"
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
              <datalist id="category-suggestions">
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name} />
                ))}
              </datalist>
              <p className="mt-1 text-[11px] text-marron/65">
                Champ libre : une nouvelle catégorie est créée automatiquement
                si elle n&apos;existe pas encore.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="slug"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Lien URL (automatique)
              </label>
              <input
                id="slug"
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugManuallyEdited(true);
                  setSlug(generateSlug(e.target.value));
                }}
                placeholder="terre-des-hautes-terres"
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 font-mono text-xs text-marron focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="description"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Description détaillée *
              </label>
              <textarea
                id="description"
                rows={5}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez l'inspiration, le rendu visuel, la texture et l'ambiance qu'apporte cette pièce..."
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm leading-relaxed text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 3. Caractéristiques artisanales */}
        <section className="space-y-5 rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-serif text-2xl text-noir">
            3. Caractéristiques artisanales
          </h2>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div>
              <label
                htmlFor="dimensions"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Dimensions
              </label>
              <input
                id="dimensions"
                type="text"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="Ex. : 90 × 120 cm"
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="materials"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Matériaux
              </label>
              <input
                id="materials"
                type="text"
                value={materials}
                onChange={(e) => setMaterials(e.target.value)}
                placeholder="Ex. : Terre cuite fumée, pigments"
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="origin"
                className="block text-xs font-semibold uppercase tracking-[0.12em] text-marron"
              >
                Origine
              </label>
              <input
                id="origin"
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                className="mt-2 w-full rounded-lg border border-beige bg-creme/30 px-4 py-3 text-sm text-noir focus:border-terracotta focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </section>

        {/* 4. Visibilité */}
        <section className="space-y-4 rounded-2xl border border-beige bg-white p-6 shadow-card sm:p-8">
          <h2 className="font-serif text-2xl text-noir">
            4. Vente &amp; visibilité sur le site
          </h2>

          <div
            className={`flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${
              sold
                ? "border-emerald-300 bg-emerald-50"
                : "border-beige bg-creme/30"
            }`}
          >
            <div>
              <span className="block text-sm font-semibold text-noir">
                {sold ? "Ce produit est vendu" : "Ce produit est disponible"}
              </span>
              <span className="text-xs text-marron/75">
                {sold
                  ? "Il reste visible avec la mention « Vendu » et ne peut plus être ajouté au panier. Enregistrez pour valider la vente."
                  : "Cliquez sur « Vendu » dès que la pièce est vendue, puis enregistrez : la vente sera ajoutée à l'historique des transactions."}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSold((prev) => !prev)}
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                sold
                  ? "border border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-100"
                  : "bg-emerald-700 text-white hover:bg-emerald-800"
              }`}
            >
              {sold ? (
                <Undo2 className="h-4 w-4" />
              ) : (
                <ShoppingBag className="h-4 w-4" />
              )}
              <span>{sold ? "Annuler la vente" : "Vendu"}</span>
            </button>
          </div>

          <label className="flex cursor-pointer items-start gap-3.5 rounded-xl border border-beige p-4 hover:bg-creme/40">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-marron text-terracotta focus:ring-terracotta"
            />
            <div>
              <span className="block text-sm font-semibold text-noir">
                Publier ce produit sur le site public
              </span>
              <span className="text-xs text-marron/75">
                Décochez cette case pour conserver la fiche en brouillon ou
                masquer temporairement une pièce.
              </span>
            </div>
          </label>

          <label className="flex cursor-pointer items-start gap-3.5 rounded-xl border border-beige p-4 hover:bg-creme/40">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-marron text-terracotta focus:ring-terracotta"
            />
            <div>
              <span className="block text-sm font-semibold text-noir">
                Mettre en avant sur la page d&apos;accueil
              </span>
              <span className="text-xs text-marron/75">
                Affiche cette création dans la sélection « Pièces coup de cœur »
                de l&apos;accueil.
              </span>
            </div>
          </label>
        </section>

        {/* Boutons d'action */}
        <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
          <Link
            to={ADMIN_ROUTES.products}
            className="inline-flex items-center justify-center rounded-lg border border-beige bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-marron hover:bg-creme"
          >
            Annuler
          </Link>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-terracotta px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-sm transition-colors hover:bg-terracotta-dark disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>
              {saving
                ? "Enregistrement..."
                : isEditMode
                  ? "Enregistrer les modifications"
                  : "Publier le produit"}
            </span>
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Supprimer ce produit ?"
        description={`Êtes-vous sûr de vouloir supprimer définitivement « ${name} » ?`}
        isLoading={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </div>
  );
}
