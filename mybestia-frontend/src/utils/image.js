const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

const extOf = (mime) =>
  ({ "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" })[mime] ||
  "jpg";

// Kompresi di klien agar kuota Storage tidak cepat penuh.
export const compressImage = async (file, maxDim = 1600, quality = 0.82) => {
  if (!ALLOWED.includes(file.type)) {
    throw new Error("Format foto harus JPG, PNG, atau WebP.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  if (file.size <= 1_500_000) return { blob: file, ext: extOf(file.type) };

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  const type = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, type, quality),
  );
  if (!blob) throw new Error("Gagal mengompres foto.");
  return { blob, ext: extOf(type) };
};
