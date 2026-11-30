// Keep upload and deletion mapped to the same storage bucket.
import type { SupabaseClient } from "@supabase/supabase-js";

const uploadPaths = new WeakMap<File, string>();

// Admin photos are often multi-MB phone or PNG exports; pages show them at most ~800px wide (1600px covers 2x screens).
const MAX_IMAGE_EDGE = 1600;
const WEBP_QUALITY = 0.8;
const PASSTHROUGH_TYPES = new Set(["image/gif", "image/svg+xml"]);
// Every upload gets a fresh UUID path and is never overwritten, so browsers and the CDN may keep it for a year
// (Supabase's default is 1 hour, which re-downloads every image and bills the egress again).
export const IMAGE_CACHE_SECONDS = "31536000";

// Keeps the original when the browser cannot encode WebP or re-encoding would not make the file smaller.
async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || PASSTHROUGH_TYPES.has(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = new OffscreenCanvas(Math.round(bitmap.width * scale), Math.round(bitmap.height * scale));
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await canvas.convertToBlob({ type: "image/webp", quality: WEBP_QUALITY });
    if (blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, { type: "image/webp" });
  } catch (error) {
    console.warn("Không nén được ảnh, tải bản gốc lên", { file: file.name, size: file.size, error });
    return file;
  }
}

export const CONTENT_IMAGE_BUCKETS = {
  products: "product-images",
  posts: "post-images",
} as const;

async function uploadImage(client: SupabaseClient, bucket: string, file: File, label: string) {
  try {
    const storage = client.storage.from(bucket);
    const upload = await shrinkImage(file);
    const path = uploadPaths.get(file) ?? `${crypto.randomUUID()}-${upload.name}`;
    uploadPaths.set(file, path);
    const { error } = await storage.upload(path, upload, { contentType: upload.type, cacheControl: IMAGE_CACHE_SECONDS });
    if (error) {
      // A response can be lost after storage accepted the file. Reuse the same path on retry.
      const { data: existing, error: checkError } = await storage.info(path);
      if (checkError || !existing) throw error;
    }
    return storage.getPublicUrl(path).data.publicUrl;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`${label}: ${reason}`, { cause: error });
  }
}

export async function uploadContentImages(
  client: SupabaseClient,
  table: keyof typeof CONTENT_IMAGE_BUCKETS,
  images: { currentUrl: string | null; mainFile?: File; galleryFiles: File[]; galleryUrls: string[]; uploadedFiles: Map<File, string> },
) {
  const bucket = CONTENT_IMAGE_BUCKETS[table];
  async function uploadOnce(file: File, label: string) {
    const saved = images.uploadedFiles.get(file);
    if (saved) return saved;
    const url = await uploadImage(client, bucket, file, label);
    images.uploadedFiles.set(file, url);
    return url;
  }
  const imageUrl = images.mainFile
    ? await uploadOnce(images.mainFile, "Lỗi tải ảnh")
    : images.currentUrl;
  const newUrls: string[] = [];
  for (const file of images.galleryFiles) newUrls.push(await uploadOnce(file, "Lỗi tải ảnh phụ"));
  // Do not mutate editor state before the DB save: removed pending files must stay removed after a failed save.
  return { imageUrl, galleryUrls: [...new Set([...images.galleryUrls, ...newUrls])] };
}
