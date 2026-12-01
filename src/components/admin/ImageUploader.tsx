import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { uploadImageAsset } from "../../lib/imageOptimizer";

interface ImageUploaderProps {
  images: string[];
  onChange: (nextImages: string[]) => void;
  maxImages?: number;
}

interface PendingPreview {
  id: string;
  localUrl: string;
  fileName: string;
}

export function ImageUploader({
  images,
  onChange,
  maxImages = 12,
}: ImageUploaderProps): JSX.Element {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);

  const [replaceIndex, setReplaceIndex] = useState<number | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const [draggedCardIndex, setDraggedCardIndex] = useState<number | null>(null);
  const [pendingUploads, setPendingUploads] = useState<PendingPreview[]>([]);
  const [replacingIndex, setReplacingIndex] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isUploading = pendingUploads.length > 0 || replacingIndex !== null;

  const handleFilesSelected = async (fileList: FileList | null): Promise<void> => {
    if (!fileList || fileList.length === 0) return;
    setFeedback(null);

    const files = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );

    if (files.length === 0) {
      setFeedback({
        type: "error",
        text: "Veuillez sélectionner uniquement des fichiers image (JPG, PNG, WebP).",
      });
      return;
    }

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      setFeedback({
        type: "error",
        text: `Vous avez atteint la limite maximale de ${maxImages} photos.`,
      });
      return;
    }

    const acceptedFiles = files.slice(0, remainingSlots);
    const previews: PendingPreview[] = acceptedFiles.map((file, idx) => ({
      id: `${Date.now()}-${idx}`,
      localUrl: URL.createObjectURL(file),
      fileName: file.name,
    }));

    setPendingUploads((prev) => [...prev, ...previews]);

    const uploadedUrls: string[] = [];
    let failedCount = 0;

    for (let i = 0; i < acceptedFiles.length; i += 1) {
      const file = acceptedFiles[i];
      const preview = previews[i];
      try {
        const url = await uploadImageAsset(file, "product-images");
        uploadedUrls.push(url);
      } catch (err) {
        failedCount += 1;
        console.error("Erreur upload photo :", err);
      } finally {
        URL.revokeObjectURL(preview.localUrl);
        setPendingUploads((prev) => prev.filter((p) => p.id !== preview.id));
      }
    }

    if (uploadedUrls.length > 0) {
      onChange([...images, ...uploadedUrls]);
    }

    if (failedCount > 0 && uploadedUrls.length === 0) {
      setFeedback({
        type: "error",
        text: "Le téléversement des photos a échoué. Vérifiez la configuration de votre bucket Supabase Storage.",
      });
    } else if (failedCount > 0) {
      setFeedback({
        type: "error",
        text: `${uploadedUrls.length} photo(s) ajoutée(s), ${failedCount} échec(s).`,
      });
    } else if (uploadedUrls.length > 0) {
      setFeedback({
        type: "success",
        text:
          uploadedUrls.length === 1
            ? "Photo optimisée et ajoutée avec succès."
            : `${uploadedUrls.length} photos optimisées et ajoutées avec succès.`,
      });
    }
  };

  const handleReplaceFile = async (fileList: FileList | null): Promise<void> => {
    if (!fileList || fileList.length === 0 || replaceIndex === null) return;
    const file = fileList[0];
    if (!file.type.startsWith("image/")) {
      setFeedback({
        type: "error",
        text: "Veuillez sélectionner une image valide (JPG, PNG ou WebP).",
      });
      return;
    }

    const targetIdx = replaceIndex;
    setReplaceIndex(null);
    setReplacingIndex(targetIdx);
    setFeedback(null);

    try {
      const newUrl = await uploadImageAsset(file, "product-images");
      const next = [...images];
      next[targetIdx] = newUrl;
      onChange(next);
      setFeedback({
        type: "success",
        text: "La photo a été remplacée avec succès.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Impossible de remplacer cette photo.",
      });
    } finally {
      setReplacingIndex(null);
    }
  };

  const handleRemoveImage = (index: number): void => {
    onChange(images.filter((_, idx) => idx !== index));
    setFeedback(null);
  };

  const handleSetMainImage = (index: number): void => {
    if (index === 0) return;
    const chosen = images[index];
    const remaining = images.filter((_, idx) => idx !== index);
    onChange([chosen, ...remaining]);
    setFeedback({
      type: "success",
      text: "Nouvelle photo principale définie.",
    });
  };

  const handleMove = (fromIndex: number, toIndex: number): void => {
    if (toIndex < 0 || toIndex >= images.length || fromIndex === toIndex) return;
    const next = [...images];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onChange(next);
  };

  return (
    <div className="space-y-5">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingOver(true);
        }}
        onDragLeave={() => setIsDraggingOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingOver(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            void handleFilesSelected(e.dataTransfer.files);
          }
        }}
        className={`relative rounded-xl border-2 border-dashed p-6 text-center transition-all sm:p-8 ${
          isDraggingOver
            ? "border-terracotta bg-terracotta/5"
            : "border-marron/25 bg-creme/60 hover:border-terracotta/70"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          onChange={(e) => {
            void handleFilesSelected(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />

        <input
          ref={replaceInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          onChange={(e) => {
            void handleReplaceFile(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-beige/80 text-terracotta">
          {isUploading ? (
            <Loader2 className="h-7 w-7 animate-spin" />
          ) : (
            <UploadCloud className="h-7 w-7" />
          )}
        </div>

        <h3 className="mt-4 font-serif text-xl text-noir">
          Ajoutez les photos de votre création
        </h3>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-marron/75 sm:text-sm">
          Prenez des photos depuis votre téléphone ou glissez-les ici. Elles
          sont automatiquement optimisées pour le web et stockées dans Supabase.
        </p>

        <div className="mt-5">
          <button
            type="button"
            disabled={isUploading || images.length >= maxImages}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-terracotta px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-sm hover:bg-terracotta-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="h-4 w-4" />
            <span>Sélectionner des photos</span>
          </button>
        </div>

        <p className="mt-3 text-[11px] text-marron/60">
          JPG, PNG ou WebP • Sélection multiple possible ({images.length}/
          {maxImages} photos)
        </p>
      </div>

      {feedback && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-lg border p-3.5 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {(images.length > 0 || pendingUploads.length > 0) && (
        <div>
          <p className="mb-3 text-xs font-medium text-marron/80">
            La <strong>première photo</strong> est utilisée comme photo
            principale dans le catalogue. Glissez les cartes ou utilisez les
            flèches pour changer l&apos;ordre.
          </p>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((url, index) => {
              const isMain = index === 0;
              const isBeingReplaced = replacingIndex === index;

              return (
                <div
                  key={`${url}-${index}`}
                  draggable
                  onDragStart={() => setDraggedCardIndex(index)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedCardIndex !== null) {
                      handleMove(draggedCardIndex, index);
                      setDraggedCardIndex(null);
                    }
                  }}
                  className={`relative flex flex-col overflow-hidden rounded-xl border bg-white shadow-sm transition-all ${
                    isMain
                      ? "border-terracotta ring-2 ring-terracotta/25"
                      : "border-beige"
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full bg-beige">
                    <img
                      src={url}
                      alt={`Photo produit ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    {isBeingReplaced && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-noir/65 text-creme">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span className="mt-2 text-xs font-medium">
                          Remplacement en cours...
                        </span>
                      </div>
                    )}

                    <div className="absolute left-3 top-3">
                      {isMain ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-terracotta px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                          <Star className="h-3 w-3 fill-current" />
                          Photo principale
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-noir/75 px-2.5 py-1 text-[11px] font-medium text-creme">
                          Photo #{index + 1}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      disabled={isBeingReplaced}
                      title="Supprimer cette photo"
                      className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-red-700 shadow-sm hover:bg-red-600 hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-beige/80 bg-creme/40 p-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleMove(index, index - 1)}
                        disabled={index === 0 || isBeingReplaced}
                        aria-label="Déplacer vers la gauche"
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-beige bg-white text-marron hover:border-marron disabled:opacity-35"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleMove(index, index + 1)}
                        disabled={
                          index === images.length - 1 || isBeingReplaced
                        }
                        aria-label="Déplacer vers la droite"
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-beige bg-white text-marron hover:border-marron disabled:opacity-35"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isMain && (
                        <button
                          type="button"
                          onClick={() => handleSetMainImage(index)}
                          disabled={isBeingReplaced}
                          className="inline-flex items-center gap-1 rounded border border-terracotta/40 bg-white px-2.5 py-1.5 text-[11px] font-medium text-terracotta hover:bg-terracotta hover:text-white"
                        >
                          <Star className="h-3 w-3" />
                          <span>Principale</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setReplaceIndex(index);
                          replaceInputRef.current?.click();
                        }}
                        disabled={isBeingReplaced}
                        className="inline-flex items-center gap-1 rounded border border-beige bg-white px-2.5 py-1.5 text-[11px] font-medium text-marron hover:border-marron hover:text-noir"
                      >
                        <RefreshCw className="h-3 w-3" />
                        <span>Remplacer</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {pendingUploads.map((pending) => (
              <div
                key={pending.id}
                className="relative flex flex-col overflow-hidden rounded-xl border border-beige bg-white opacity-90 shadow-sm"
              >
                <div className="relative aspect-[4/3] w-full bg-beige">
                  <img
                    src={pending.localUrl}
                    alt={pending.fileName}
                    className="h-full w-full object-cover blur-[1px]"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-noir/55 p-4 text-center text-creme">
                    <Loader2 className="h-6 w-6 animate-spin" />
                    <span className="mt-2 text-xs font-medium">
                      Optimisation &amp; envoi...
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
