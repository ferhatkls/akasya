import "server-only";

export const bucket = "akasya-images";
export function storageUrl() {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/$/, "");
  return url && /^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(url) ? url : null;
}
export function uploadedImage(src: string) {
  const url = storageUrl();
  const prefix = url + "/storage/v1/object/public/" + bucket + "/";
  return (
    !!url &&
    src.startsWith(prefix) &&
    /^[a-f0-9]{64}\.webp$/.test(src.slice(prefix.length))
  );
}
export function catalogImage(src: string) {
  return (
    /^\/images\/[a-zA-Z0-9_/-]+\.(webp|png|jpe?g)$/.test(src) ||
    uploadedImage(src)
  );
}
