// Give images uploaded before IMAGE_CACHE_SECONDS existed the same long cache header (Supabase stores it per file).
// Dry run by default; --apply re-uploads each file's own bytes at the same path, so URLs and rows stay unchanged.
import { createClient } from "@supabase/supabase-js";
import { CONTENT_IMAGE_BUCKETS, IMAGE_CACHE_SECONDS } from "../src/lib/content-images.ts";
import { loadAllRows } from "../src/lib/load-rows.ts";

const apply = process.argv.includes("--apply");
const TARGET_CACHE_CONTROL = `max-age=${IMAGE_CACHE_SECONDS}`;

async function backfillBucket(client, bucket) {
  const storage = client.storage.from(bucket);
  const files = await loadAllRows((from, to) => storage.list("", {
    limit: to - from + 1, offset: from, sortBy: { column: "name", order: "asc" },
  }));
  for (const file of files) {
    // Folders come back without an id; skip files that already carry the long cache header.
    if (!file.id || file.metadata?.cacheControl === TARGET_CACHE_CONTROL) continue;
    if (apply) {
      const { data: blob, error: downloadError } = await storage.download(file.name);
      if (downloadError) throw new Error(`Cannot download ${bucket}/${file.name}: ${downloadError.message}`);
      const { error } = await storage.update(file.name, blob, {
        contentType: file.metadata?.mimetype, cacheControl: IMAGE_CACHE_SECONDS,
      });
      if (error) throw new Error(`Cannot update ${bucket}/${file.name}: ${error.message}`);
    }
    console.info(JSON.stringify({ bucket, path: file.name, from: file.metadata?.cacheControl, action: apply ? "updated" : "candidate" }));
  }
}

try {
  const url = process.env.PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Set PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for the intended project.");
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  for (const bucket of Object.values(CONTENT_IMAGE_BUCKETS)) await backfillBucket(client, bucket);
} catch (error) {
  console.error("Image cache backfill failed. No further files will be processed.", error);
  process.exitCode = 1;
}
