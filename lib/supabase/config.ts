/**
 * Supabase connection settings, read directly so public pages still build
 * (with an empty catalogue) when the variables are not set, e.g. in CI.
 * The anon key is public by design; RLS limits what it can read.
 */
export function supabaseConfig(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  )?.trim();
  return url && anonKey ? { url, anonKey } : null;
}

export const PRODUCT_IMAGES_BUCKET = "product-images";

/** Public URL of an object in the product-images bucket. */
export function productImageUrl(path: string): string {
  const cfg = supabaseConfig();
  if (!cfg) return "";
  return `${cfg.url}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}
