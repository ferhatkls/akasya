"use client";
import { useState } from "react";
type Props = {
  label: string;
  name?: string;
  fallback?: string;
  value?: string;
  images: string[];
  onSelect?: (src: string) => void;
  onBusy?: (busy: boolean) => void;
};
export default function ImagePicker({
  label,
  fallback,
  name = "image",
  value = "",
  images,
  onSelect,
  onBusy,
}: Props) {
  const [local, setLocal] = useState(value);
  const [uploaded, setUploaded] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const src = onSelect ? value : local;
  function select(path: string) {
    setError("");
    setLocal(path);
    onSelect?.(path);
  }
  async function upload(file: File) {
    if (file.size > 4194304 || !file.size)
      return setError("Dosya boş veya 4 MB sınırını aşıyor.");
    setBusy(true);
    onBusy?.(true);
    setError("");
    try {
      const response = await fetch("/api/admin/images", {
        method: "POST",
        body: file,
      });
      const result = await response.json();
      if (!response.ok || !result.src) {
        setError(result.error || "Yükleme başarısız.");
        return;
      }
      setUploaded((prev) => [result.src, ...prev]);
      select(result.src);
    } catch {
      setError("Yükleme tamamlanamadı. Bağlantınızı kontrol edin.");
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }
  return (
    <div className="min-w-0 space-y-2">
      <label>
        {label}
        <select
          required={busy || !fallback}
          name={name}
          value={busy ? "" : src}
          onChange={(e) => select(e.target.value)}
          onMouseDown={(e) => {
            if (busy) e.preventDefault();
          }}
        >
          <option value="">
            {busy
              ? "Yükleniyor…"
              : fallback
                ? "Otomatik · İlk yayındaki ürün"
                : "Hazır görsel seçin"}
          </option>
          {Array.from(new Set([...images, ...uploaded, src]))
            .filter(Boolean)
            .map((path) => (
              <option key={path} value={path}>
                {path.startsWith("https://")
                  ? "Yüklenen · " + path.split("/").pop()?.slice(0, 10)
                  : path.split("/").pop()}
              </option>
            ))}
        </select>
      </label>
      {(src || fallback) && (
        <img
          src={src || fallback}
          alt={label + " önizlemesi"}
          className={
            fallback
              ? "rounded-full object-cover size-28 bg-stone-50"
              : "rounded-lg object-contain w-36 h-24 bg-stone-50"
          }
        />
      )}
      <label className="block">
        Bilgisayardan yükle
        <input
          type="file"
          disabled={busy}
          accept="image/jpeg,image/png,image/webp"
          className="block w-full text-xs file:cursor-pointer file:mr-2 file:font-medium"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void upload(file);
          }}
        />
      </label>
      <small className="block">
        JPG, PNG veya WebP · En fazla 4 MB. Yüklenen dosya herkese açık olur.
        Sitede kullanmak için kaydedin.
      </small>
      {busy && <span role="status">Yükleniyor…</span>}
      {error && (
        <p role="alert" className="text-red-800">
          {error}
        </p>
      )}
    </div>
  );
}
