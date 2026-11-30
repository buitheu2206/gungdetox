// Re-encode oversized product/blog images to WebP and point the rows at the new files.
// Dry run by default; --apply uploads and updates rows. Old files stay for audit-orphan-images.mjs.
// Run with --apply only while nobody is editing products or posts in the admin.
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { CONTENT_IMAGE_BUCKETS, IMAGE_CACHE_SECONDS } from "../src/lib/content-images.ts";
import { loadAllRows } from "../src/lib/load-rows.ts";

// Same limits as the admin upload in src/lib/content-images.ts.
const MAX_IMAGE_EDGE = 1600;
const WEBP_QUALITY = 80;
const apply = process.argv.includes("--apply");

async function shrink(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Cannot download ${url}: HTTP ${response.status}`);
  const original = Buffer.from(await response.arrayBuffer());
  const webp = await sharp(original).rotate()
    .resize({ width: MAX_IMAGE_EDGE, height: MAX_IMAGE_EDGE, fit: "inside", withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY }).toBuffer();
  return { original, webp };
}

async function uploadWebp(storage, url, webp) {
  const name = decodeURIComponent(url.split("/").pop()).replace(/^[0-9a-f-]{36}-/, "").replace(/\.[^.]+$/, "");
  const path = `${crypto.randomUUID()}-${name}.webp`;
  const { error } = await storage.upload(path, webp, { contentType: "image/webp", cacheControl: IMAGE_CACHE_SECONDS });
  if (error) throw new Error(`Cannot upload ${path}: ${error.message}`);
  return storage.getPublicUrl(path).data.publicUrl;
}

async function shrinkTable(client, table) {
  const storage = client.storage.from(CONTENT_IMAGE_BUCKETS[table]);
  const bucketPrefix = storage.getPublicUrl("").data.publicUrl;
  const rows = await loadAllRows((from, to) => client.from(table).select("id, image_url, gallery_images").order("id").range(from, to));
  const urls = new Set(rows.flatMap((row) => [row.image_url, ...(row.gallery_images ?? [])]).filter((url) => url?.startsWith(bucketPrefix)));
  const replacements = new Map();
  let before = 0;
  let after = 0;
  for (const url of urls) {
    const { original, webp } = await shrink(url);
    if (webp.length >= original.length) continue;
    before += original.length;
    after += webp.length;
    replacements.set(url, apply ? await uploadWebp(storage, url, webp) : url);
    console.info(JSON.stringify({ table, url, beforeKB: original.length >> 10, afterKB: webp.length >> 10 }));
  }
  console.info(JSON.stringify({ table, images: replacements.size, beforeMB: (before / 1e6).toFixed(1), afterMB: (after / 1e6).toFixed(1) }));
  if (!apply) return;
  const swap = (url) => replacements.get(url) ?? url;
  for (const row of rows) {
    const update = { image_url: row.image_url && swap(row.image_url), gallery_images: row.gallery_images?.map(swap) ?? row.gallery_images };
    if (update.image_url === row.image_url && JSON.stringify(update.gallery_images) === JSON.stringify(row.gallery_images)) continue;
    const { error } = await client.from(table).update(update).eq("id", row.id);
    if (error) throw new Error(`Cannot update ${table} ${row.id}: ${error.message}`);
  }
}

try {
  const url = process.env.PUBLIC_SUPABASE_URL;
  // A dry run only reads public rows, so the anon key is enough; writing needs the service role key.
  const key = apply ? process.env.SUPABASE_SERVICE_ROLE_KEY : process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Set PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (required for --apply) for the intended project.");
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  for (const table of Object.keys(CONTENT_IMAGE_BUCKETS)) await shrinkTable(client, table);
} catch (error) {
  console.error("Image shrink failed", error);
  process.exitCode = 1;
}
