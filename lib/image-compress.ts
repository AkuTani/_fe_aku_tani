/**
 * Kompresi gambar di sisi klien sebelum upload ke POST /api/pests/scan.
 * Batas mengikuti default backend PEST_MAX_IMAGE_MB=5 dan maxImageDimension=1600.
 */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_UPLOAD_MB = 5;
export const MAX_IMAGE_DIMENSION = 1600;
const MAX_SOURCE_BYTES = 25 * 1024 * 1024;
const JPEG_QUALITIES = [0.85, 0.75, 0.65, 0.55];
const UNSUPPORTED_TYPES = new Set(["image/svg+xml", "image/gif"]);
export type ImageProcessErrorCode =
  | "too_large"
  | "unsupported"
  | "empty"
  | "decode";
export class ImageProcessError extends Error {
  readonly code: ImageProcessErrorCode;
  constructor(message: string, code: ImageProcessErrorCode) {
    super(message);
    this.name = "ImageProcessError";
    this.code = code;
  }
}
export type CompressedImage = {
  blob: Blob;
  width: number;
  height: number;
  size: number;
  originalSize: number;
  filename: string;
};
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}
type DecodedImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
};
export async function compressImageFile(
  input: File | Blob,
  originalName?: string,
): Promise<CompressedImage> {
  if (input.size === 0) {
    throw new ImageProcessError(
      "File gambar kosong. Pilih gambar lain.",
      "empty",
    );
  }
  if (input.size > MAX_SOURCE_BYTES) {
    throw new ImageProcessError(
      `File terlalu besar (${formatFileSize(input.size)}). Maksimal 25 MB sebelum kompresi.`,
      "too_large",
    );
  }
  const type = input.type.toLowerCase();
  if (type && (!type.startsWith("image/") || UNSUPPORTED_TYPES.has(type))) {
    throw new ImageProcessError(
      "Format file tidak didukung. Gunakan foto JPG, PNG, atau WebP.",
      "unsupported",
    );
  }
  let decoded: DecodedImage | null = null;
  try {
    try {
      decoded = await decodeImage(input);
    } catch {
      throw new ImageProcessError(
        "Gambar tidak dapat dibaca. Coba foto JPG/PNG lain atau ambil ulang dari kamera.",
        "decode",
      );
    }
    const longest = Math.max(decoded.width, decoded.height);
    if (!Number.isFinite(longest) || longest <= 0) {
      throw new ImageProcessError(
        "Gambar tidak dapat dibaca. Coba foto lain.",
        "decode",
      );
    }
    const scale = longest > MAX_IMAGE_DIMENSION ? MAX_IMAGE_DIMENSION / longest : 1;
    const width = Math.max(1, Math.round(decoded.width * scale));
    const height = Math.max(1, Math.round(decoded.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      throw new ImageProcessError(
        "Browser tidak dapat mengompres gambar. Coba browser lain.",
        "decode",
      );
    }
    // Latar putih supaya PNG transparan tidak menjadi hitam saat diubah ke JPEG.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(decoded.source, 0, 0, width, height);
    let output: Blob | null = null;
    for (const quality of JPEG_QUALITIES) {
      const blob = await canvasToBlob(canvas, "image/jpeg", quality);
      if (!blob) continue;
      output = blob;
      if (blob.size <= MAX_UPLOAD_BYTES) break;
    }
    if (!output) {
      throw new ImageProcessError(
        "Gambar gagal dikompresi. Coba foto lain.",
        "decode",
      );
    }
    if (output.size > MAX_UPLOAD_BYTES) {
      throw new ImageProcessError(
        `Ukuran gambar masih ${formatFileSize(output.size)} setelah dikompresi. Maksimal ${MAX_UPLOAD_MB} MB.`,
        "too_large",
      );
    }
    const fallbackName = input instanceof File ? input.name : undefined;
    return {
      blob: output,
      width,
      height,
      size: output.size,
      originalSize: input.size,
      filename: outputFilename(originalName ?? fallbackName),
    };
  } finally {
    decoded?.cleanup();
  }
}
function outputFilename(name: string | undefined): string {
  const base = (name ?? "scan").replace(/\.[^.]+$/, "").trim() || "scan";
  return `${base}.jpg`;
}
async function decodeImage(input: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(input, {
        imageOrientation: "from-image",
      });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Browser/WebView lama bisa menolak opsi; jatuh ke elemen <img>
      // yang menerapkan orientasi EXIF secara otomatis.
    }
  }
  const objectUrl = URL.createObjectURL(input);
  try {
    const image = await loadHtmlImage(objectUrl);
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      cleanup: () => URL.revokeObjectURL(objectUrl),
    };
  } catch (error) {
    URL.revokeObjectURL(objectUrl);
    throw error;
  }
}
function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Gambar tidak dapat dibaca."));
    image.src = src;
  });
}
function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}
