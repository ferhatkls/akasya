import { createClient } from "@supabase/supabase-js";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { isAdmin } from "@/lib/admin";
import { localOrigin } from "@/lib/origin";
import { bucket, storageUrl } from "@/lib/storage";

const maxBytes = 4 * 1024 * 1024;
const error = (message: string, status = 400) =>
  Response.json({ error: message }, { status });
export async function POST(request: Request) {
  if (request.headers.get("origin") !== localOrigin || !(await isAdmin()))
    return error("Yönetici girişi gerekli.", 403);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > maxBytes)
    return error("En fazla 4 MB yükleyebilirsiniz.", 413);
  const type = request.headers.get("content-type") ?? "";
  if (!["image/jpeg", "image/png", "image/webp"].includes(type))
    return error("JPG, PNG veya WebP seçin.");
  let bytes: Buffer;
  try {
    const input = Buffer.from(await request.arrayBuffer());
    if (input.length !== size) return error("Dosya okunamadı.");
    const photo = sharp(input, {
      limitInputPixels: 40000000,
      failOn: "warning",
    });
    const meta = await photo.metadata();
    if (type !== "image/" + meta.format || (meta.pages ?? 1) > 1)
      return error("Tek kareli JPG, PNG veya WebP seçin.");
    bytes = await photo
      .rotate()
      .resize(2000, 2000, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();
    if (bytes.length > maxBytes)
      return error("Daha küçük bir görsel seçin.", 413);
  } catch {
    return error(
      "Görsel okunamadı. Geçerli ve en fazla 40 megapiksel bir fotoğraf seçin.",
    );
  }
  const url = storageUrl(),
    key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key)
    return error(
      "Supabase Storage bağlı değil. Sunucu ayarlarını kontrol edin.",
      503,
    );
  try {
    const storage = createClient(url, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    }).storage;
    const existing = await storage.getBucket(bucket);
    if (existing.error) {
      if (
        Number(existing.error.statusCode) !== 404 &&
        existing.error.message !== "Bucket not found"
      )
        return error(
          "Storage erişimi sağlanamadı. Proje adresini ve anahtarı kontrol edin.",
          502,
        );
      const created = await storage.createBucket(bucket, {
        public: true,
        allowedMimeTypes: ["image/webp"],
        fileSizeLimit: maxBytes,
      });
      if (created.error && !(await storage.getBucket(bucket)).data?.public)
        return error("Görsel deposu oluşturulamadı.", 502);
    } else if (!existing.data?.public)
      return error("akasya-images deposu herkese açık değil.", 409);
    const name = createHash("sha256").update(bytes).digest("hex") + ".webp";
    const files = storage.from(bucket);
    const saved = await files.upload(name, bytes, {
      contentType: "image/webp",
      cacheControl: "31536000",
      upsert: false,
    });
    if (saved.error && !(await files.exists(name)).data)
      return error(
        "Görsel kaydedilemedi. Storage izinlerini ve kotayı kontrol edin.",
        502,
      );
    return Response.json({ src: files.getPublicUrl(name).data.publicUrl });
  } catch {
    return error("Görsel deposuna ulaşılamadı. Tekrar deneyin.", 502);
  }
}
