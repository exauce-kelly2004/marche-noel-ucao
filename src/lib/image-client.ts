"use client";

/** Redimensionne (1600 px max) et convertit en WebP avant l'envoi. L'image n'est jamais recadrée. */
export async function compressImage(file: Blob, max = 1600, quality = 0.86): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Navigateur non compatible.");
  ctx.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Compression impossible."))), "image/webp", quality),
  );
}

/**
 * Détourage automatique dans le navigateur (fond retiré). Facultatif : en cas d'échec ou de
 * délai dépassé (connexion lente, appareil modeste), on garde simplement la photo d'origine.
 */
export async function removeBackground(image: Blob, timeoutMs = 45_000): Promise<Blob | null> {
  try {
    const mod = await import("@imgly/background-removal");
    const result = await Promise.race([
      mod.removeBackground(image, { output: { format: "image/webp", quality: 0.9 } }),
      new Promise<null>((r) => setTimeout(() => r(null), timeoutMs)),
    ]);
    return result;
  } catch (e) {
    console.warn("Détourage indisponible, photo d'origine conservée.", e);
    return null;
  }
}

export async function uploadImages(original: Blob, cutout: Blob | null): Promise<{ url: string; cutoutUrl: string | null }> {
  const fd = new FormData();
  fd.append("file", new File([original], "photo.webp", { type: "image/webp" }));
  if (cutout) fd.append("cutout", new File([cutout], "detoure.webp", { type: "image/webp" }));
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = (await res.json()) as { url?: string; cutoutUrl?: string | null; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error || "Envoi de la photo impossible.");
  return { url: data.url, cutoutUrl: data.cutoutUrl ?? null };
}
