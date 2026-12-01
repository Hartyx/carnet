import { isSupabaseConfigured, supabase } from "./supabase";

/**
 * Optimise automatiquement une photo prise au téléphone ou sur ordinateur
 * avant l'envoi (max 1920px, format WebP 86%).
 */
export async function optimizeImageForWeb(
  file: File,
  maxDimension = 1920,
  quality = 0.86
): Promise<File> {
  if (file.type === "image/svg+xml") {
    return file;
  }

  return new Promise<File>((resolve) => {
    const img = new window.Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);

      let { width, height } = img;
      if (width > maxDimension || height > maxDimension) {
        if (width >= height) {
          height = Math.round((height * maxDimension) / width);
          width = maxDimension;
        } else {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file);
            return;
          }
          const baseName = file.name.replace(/\.[^/.]+$/, "");
          resolve(
            new File([blob], `${baseName}.webp`, {
              type: "image/webp",
              lastModified: Date.now(),
            })
          );
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Impossible de lire l'image."));
    reader.readAsDataURL(file);
  });
}

/**
 * Téléverse l'image optimisée dans Supabase Storage (`product-images` ou `qrcodes`).
 * Si les clés Supabase ne sont pas encore renseignées, utilise un encodage local
 * instantané afin que l'aperçu fonctionne immédiatement.
 */
export async function uploadImageAsset(
  rawFile: File,
  bucket: "product-images" | "qrcodes" = "product-images"
): Promise<string> {
  const maxDim = bucket === "qrcodes" ? 900 : 1600;
  const optimized = await optimizeImageForWeb(rawFile, maxDim, 0.84);

  if (isSupabaseConfigured && supabase) {
    const ext = optimized.type === "image/svg+xml" ? "svg" : "webp";
    const uniquePath = `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 9)}.${ext}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(uniquePath, optimized, {
        cacheControl: "3600",
        upsert: false,
        contentType: optimized.type,
      });

    if (error) {
      throw new Error(
        `Erreur Supabase Storage (${bucket}) : ${error.message}`
      );
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(uniquePath);
    return data.publicUrl;
  }

  // Mode aperçu local sans clés Supabase
  return fileToDataUrl(optimized);
}

/**
 * Supprime proprement un ancien fichier de Supabase Storage s'il provient du bucket.
 */
export async function deleteSupabaseImageIfApplicable(
  publicUrl: string
): Promise<void> {
  if (!isSupabaseConfigured || !supabase || !publicUrl.includes("/storage/v1/object/public/")) {
    return;
  }

  try {
    const marker = "/storage/v1/object/public/";
    const idx = publicUrl.indexOf(marker);
    if (idx === -1) return;
    const rest = publicUrl.slice(idx + marker.length);
    const slashIdx = rest.indexOf("/");
    if (slashIdx === -1) return;
    const bucket = rest.slice(0, slashIdx);
    const filePath = rest.slice(slashIdx + 1);
    if (bucket && filePath) {
      await supabase.storage.from(bucket).remove([filePath]);
    }
  } catch {
    // Nettoyage non bloquant
  }
}
