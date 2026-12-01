import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";

interface ProductGalleryProps {
  images: string[];
  productName: string;
}

export function ProductGallery({
  images,
  productName,
}: ProductGalleryProps): JSX.Element {
  const safeImages =
    images.length > 0 ? images : ["/images/hero-carnet.jpg"];
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setSelectedIndex(0);
  }, [images]);

  const goPrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === 0 ? safeImages.length - 1 : prev - 1
    );
  }, [safeImages.length]);

  const goNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev === safeImages.length - 1 ? 0 : prev + 1
    );
  }, [safeImages.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen, goPrev, goNext]);

  const activeImage = safeImages[selectedIndex] ?? safeImages[0];

  const scrollToQrSection = (): void => {
    const el = document.getElementById("section-achat-qrcode");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="group relative aspect-[4/5] w-full overflow-hidden bg-beige shadow-card">
        <button
          type="button"
          onClick={scrollToQrSection}
          title="Cliquer sur la photo pour accéder au QR Code de paiement ci-dessous"
          className="block h-full w-full cursor-pointer text-left focus:outline-none"
        >
          <img
            src={activeImage}
            alt={`${productName} — Vue ${selectedIndex + 1}`}
            className="h-full w-full object-cover transition-all duration-500"
          />
        </button>

        {/* Bouton plein écran */}
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Agrandir la photographie"
          title="Voir en plein écran"
          className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-creme/90 text-noir shadow-sm backdrop-blur-sm transition-all hover:bg-white"
        >
          <Expand className="h-4 w-4" />
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Photo précédente"
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-creme/90 text-noir shadow-sm backdrop-blur-sm hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Photo suivante"
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-full bg-creme/90 text-noir shadow-sm backdrop-blur-sm hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-4 left-4 rounded-full bg-noir/70 px-3 py-1 text-xs text-creme backdrop-blur-sm">
              {selectedIndex + 1} / {safeImages.length}
            </div>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {safeImages.map((imgUrl, index) => {
            const isSelected = index === selectedIndex;
            return (
              <button
                key={`${imgUrl}-${index}`}
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Afficher la photo ${index + 1}`}
                className={`relative aspect-square overflow-hidden bg-beige transition-all ${
                  isSelected
                    ? "ring-2 ring-terracotta ring-offset-2 ring-offset-creme"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`${productName} miniature ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>
      )}

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-noir/95 p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Fermer l'aperçu plein écran"
            className="absolute right-5 top-5 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-creme hover:bg-white/20"
          >
            <X className="h-6 w-6" />
          </button>

          <img
            src={activeImage}
            alt={`${productName} — Plein écran`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[85vh] max-w-5xl object-contain"
          />

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Photo précédente"
                className="absolute left-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-creme hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Photo suivante"
                className="absolute right-4 top-1/2 -translate-y-1/2 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-creme hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
