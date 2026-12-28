"use client";
import { useState, useTransition } from "react";
import type { Product } from "@/types/product";
import type { Category } from "@prisma/client";
import { Notice, Stats } from "./Operations";
import { Picture } from "./Settings";
import { saveCatalog } from "./catalog-actions";
import { saveStock } from "./stock";
type Data = { products: Product[]; categories: Category[] };
function Extra({
  category,
  categories,
  id,
}: {
  category: boolean;
  categories: Category[];
  id?: string;
}) {
  return (
    <details className="my-4">
      <summary className="cursor-pointer font-semibold">
        Ek alanlar · API bağlantısı yok
      </summary>
      <p className="hint">
        Bu bölüm yalnızca önizleme içindir. Buradaki değişiklikler kaydedilmez.
      </p>
      <div className="fields">
        <label>
          İngilizce ad
          <input />
        </label>
        {category ? (
          <>
            <label>
              Üst kategori
              <select>
                <option>Ana kategori</option>
                {categories
                  .filter((x) => x.id !== id)
                  .map((c) => (
                    <option key={c.id}>{c.name}</option>
                  ))}
              </select>
            </label>
            <label className="wide">
              Açıklama ve SEO metni
              <textarea placeholder="Üst ve alt açıklamayı --- ile ayırın." />
            </label>
            <label>
              <input type="checkbox" defaultChecked /> Aktif
            </label>
            <label>
              <input type="checkbox" defaultChecked /> Menüde göster
            </label>
          </>
        ) : (
          <>
            {[
              "İngilizce açıklama",
              "İçindekiler ve alerjenler",
              "Saklama koşulları",
              "Meta açıklama",
            ].map((t) => (
              <label key={t}>
                {t}
                <textarea />
              </label>
            ))}
            {[
              "Ürün kodu (SKU)",
              "Marka",
              "Etiketler",
              "Meta başlık",
              "Eski fiyat (TL)",
              "Toptan fiyat (TL)",
              "Asgari toptan adet",
              "KDV (%)",
            ].map((t) => (
              <label key={t}>
                {t}
                <input />
              </label>
            ))}
            <div className="wide">
              <h2>Gramaj, paket ve stok</h2>
              <Variants />
            </div>
          </>
        )}
        <Picture label={category ? "Kategori görseli" : "Ek fotoğraflar"} />
      </div>
    </details>
  );
}
function Variants() {
  const [ids, set] = useState([0]);
  return (
    <>
      {ids.map((id) => (
        <div className="fields" key={id}>
          <input
            aria-label="Gramaj veya paket"
            placeholder="500 g / 4’lü paket"
          />
          <input
            aria-label="Varyant stoku"
            type="number"
            placeholder="Stok"
            min="0"
          />
        </div>
      ))}
      <button
        type="button"
        className="tool"
        onClick={() => set([...ids, ids.length])}
      >
        + Seçenek ekle
      </button>
    </>
  );
}
function Csv({ products, categories }: Data) {
  const [info, set] = useState("");
  const header = "urun;kategori;fiyat;stok;adres";
  const file = (s: string) =>
    "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + s);
  return (
    <article>
      <h2>CSV ile toplu yükleme</h2>
      <p>Dosya önizlemesi · İçe aktarma API’si bağlı değil.</p>
      <div className="tools my-3">
        <a
          className="tool"
          download="sablon.csv"
          href={file(header + "\nSimit;simit-pogaca;80;10;simit")}
        >
          Şablonu indir
        </a>
        <a
          className="tool"
          download="urunler.csv"
          href={file(
            [
              header,
              ...products.map((p) =>
                [p.name, p.category, p.priceKurus / 100, p.stock, p.slug]
                  .map((v) =>
                    String(v)
                      .replace(/[;\r\n]/g, " ")
                      .replace(/^[=+@-]/, ""),
                  )
                  .join(";"),
              ),
            ].join("\n"),
          )}
        >
          Ürünleri dışa aktar
        </a>
      </div>
      <small>
        Noktalı virgülle ayrılmış CSV · En fazla 1 MB. Kategori sütununda
        kategori adresini kullanın.
      </small>
      <input
        type="file"
        aria-label="CSV dosyası"
        accept=".csv"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return set("");
          if (f.size > 1000000) return set("Dosya 1 MB sınırını aşıyor.");
          const [first, ...rows] = (await f.text()).trim().split(/\r?\n/);
          if (first !== header || !rows.length)
            return set(
              "Şablondaki sütunları ve veri satırlarını kontrol edin.",
            );
          const errors = rows.flatMap((r, i) => {
            const [name, cat, price, stock, slug, ...rest] = r.split(";");
            return !name ||
              rest.length ||
              !categories.some((c) => c.slug === cat) ||
              !/^\d+([.,]\d{1,2})?$/.test(price) ||
              !/^\d+$/.test(stock) ||
              !slug
              ? [i + 2]
              : [];
          });
          set(
            errors.length
              ? "Hatalı satırlar " + errors.slice(0, 10).join(", ")
              : rows.length + " satır biçim kontrolünden geçti.",
          );
        }}
      />
      <p role="status">{info}</p>
      <button disabled className="tool">
        İçe aktar
      </button>
    </article>
  );
}
export default function CatalogPanel({
  products,
  categories,
  category,
  low,
  query,
}: Data & { category: boolean; low: boolean; query: string }) {
  const [q, search] = useState(query),
    [group, filter] = useState(""),
    [state, status] = useState(""),
    [only, limit] = useState(low),
    [editing, edit] = useState(""),
    [msg, tell] = useState(""),
    [busy, start] = useTransition();
  const p = products.find((x) => x.id === editing),
    current = category ? categories.find((c) => c.id === editing) : p;
  const match = (name: string) =>
    name.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr").trim());
  const list = products.filter(
    (x) =>
      match(x.name + " " + x.slug) &&
      (!group || x.categoryId === group) &&
      (!state || x.active === (state === "live")) &&
      (!only || x.stock < 10),
  );
  const linked = (id: string) => products.filter((x) => x.categoryId === id);
  const options = categories.map((c) => (
    <option key={c.id} value={c.id}>
      {c.name}
    </option>
  ));
  function open(id: string) {
    edit(id);
    tell("");
  }
  function submit(data: FormData) {
    start(async () => {
      const error = await saveCatalog(data);
      tell(error || "Değişiklikler kaydedildi.");
      if (!error) edit("");
    });
  }
  return (
    <>
      <Notice partial>
        {category
          ? "Ad, adres ve sıra Supabase’e kaydedilir. Üst kategori, görsel, açıklama, görünürlük ve silme bağlı değil."
          : "Temel ürün bilgileri, fiyat, stok, kategori ve yayın durumu Supabase’e kaydedilir. Ek alanlar, görsel yükleme ve CSV içe aktarma bağlı değil."}
      </Notice>
      <Stats
        values={
          category
            ? {
                Kategori: categories.length,
                Ürün: products.length,
                "Boş kategori": categories.filter((c) => !linked(c.id).length)
                  .length,
                "Ürünlü kategori": categories.filter((c) => linked(c.id).length)
                  .length,
              }
            : {
                Ürün: products.length,
                Yayında: products.filter((x) => x.active).length,
                Gizli: products.filter((x) => !x.active).length,
                "Stok az": products.filter((x) => x.stock < 10).length,
              }
        }
      />
      <div className="tools">
        <button className="tool primary" onClick={() => open("new")}>
          + Yeni {category ? "kategori" : "ürün"}
        </button>
        {!category && (
          <button className="tool" onClick={() => open("csv")}>
            CSV ile toplu yükle
          </button>
        )}
        {editing && (
          <button className="tool" onClick={() => open("")}>
            Listeye dön
          </button>
        )}
      </div>
      {msg && <p role="status">{msg}</p>}
      {editing === "csv" ? (
        <Csv products={products} categories={categories} />
      ) : editing ? (
        <article key={editing}>
          <h2>{current?.name ?? (category ? "Yeni kategori" : "Yeni ürün")}</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(new FormData(e.currentTarget));
            }}
          >
            <input
              type="hidden"
              name="mode"
              value={category ? "category" : "product"}
            />
            <input type="hidden" name="id" value={current?.id ?? ""} />
            <div className="fields">
              <label>
                Ad *<input required name="name" defaultValue={current?.name} />
              </label>
              <label>
                Adres (slug)
                <input
                  name="slug"
                  defaultValue={current?.slug}
                  placeholder="Başlıktan oluşturulur"
                />
              </label>
              <label>
                Sıra
                <input
                  type="number"
                  min="0"
                  required
                  name="position"
                  defaultValue={
                    current?.position ??
                    (category ? categories : products).length
                  }
                />
              </label>
              {!category && (
                <>
                  <label>
                    Kategori *
                    <select
                      required
                      name="category"
                      defaultValue={p?.categoryId ?? ""}
                    >
                      <option value="">Seçin</option>
                      {options}
                    </select>
                  </label>
                  <label className="wide">
                    Açıklama ve gramaj
                    <textarea
                      name="description"
                      defaultValue={p?.description}
                    />
                  </label>
                  <label>
                    Satış fiyatı (TL) *
                    <input
                      required
                      type="number"
                      min="0"
                      step=".01"
                      name="price"
                      defaultValue={p ? p.priceKurus / 100 : undefined}
                    />
                  </label>
                  <label>
                    Stok *
                    <input
                      type="number"
                      name="stock"
                      min="0"
                      required
                      defaultValue={p?.stock ?? 0}
                    />
                  </label>
                  <label>
                    Rozet
                    <input
                      name="badge"
                      defaultValue={p?.badge}
                      placeholder="Yeni"
                    />
                  </label>
                  <label>
                    Ürün görseli
                    <select required name="image" defaultValue={p?.image ?? ""}>
                      <option value="">Katalogdan seçin</option>
                      {[...new Set(products.map((x) => x.image))].map((src) => (
                        <option key={src} value={src}>
                          {src.split("/").pop()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="active"
                      defaultChecked={p?.active ?? false}
                    />{" "}
                    Sitede yayında
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="featured"
                      defaultChecked={p?.featured}
                    />{" "}
                    Öne çıkan
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      name="seasonal"
                      defaultChecked={p?.seasonal}
                    />{" "}
                    Mevsimlik seçki
                  </label>
                </>
              )}
            </div>
            <Extra
              category={category}
              categories={categories}
              id={current?.id}
            />
            <div className="tools">
              <button disabled={busy} className="tool primary">
                {current
                  ? "Kaydet"
                  : category
                    ? "Kategori ekle"
                    : "Ürün oluştur"}
              </button>
              <button type="button" className="tool" onClick={() => open("")}>
                Vazgeç
              </button>
              {category && current && (
                <button type="button" disabled className="tool">
                  Kategoriyi sil
                </button>
              )}
            </div>
          </form>
        </article>
      ) : (
        <>
          <div className="tools filters">
            <input
              type="search"
              aria-label="Ara"
              placeholder="Ad veya adres ara"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            {!category && (
              <>
                <select
                  aria-label="Kategori"
                  value={group}
                  onChange={(e) => filter(e.target.value)}
                >
                  <option value="">Tüm kategoriler</option>
                  {options}
                </select>
                <select
                  aria-label="Durum"
                  value={state}
                  onChange={(e) => status(e.target.value)}
                >
                  <option value="">Tüm durumlar</option>
                  <option value="live">Yayında</option>
                  <option value="hidden">Gizli</option>
                </select>
                <label>
                  <input
                    type="checkbox"
                    checked={only}
                    onChange={(e) => limit(e.target.checked)}
                  />{" "}
                  10 adetten az
                </label>
              </>
            )}
            <button
              className="tool"
              onClick={() => {
                search("");
                filter("");
                status("");
                limit(false);
              }}
            >
              Temizle
            </button>
          </div>
          <article>
            {category
              ? categories
                  .filter((x) => match(x.name + " " + x.slug))
                  .map((x) => {
                    const items = linked(x.id);
                    return (
                      <div key={x.id} className="entry">
                        {items[0] && (
                          <img className="thumb" alt="" src={items[0].image} />
                        )}
                        <div className="grow">
                          <b>{x.name}</b>
                          <small>
                            /{x.slug} · Sıra {x.position}
                          </small>
                          <small>
                            {items.map((y) => y.name).join(", ") || "Ürün yok"}
                          </small>
                        </div>
                        <span>
                          {items.length} ürün ·{" "}
                          {items.reduce((n, y) => n + y.stock, 0)} stok
                        </span>
                        <button className="tool" onClick={() => open(x.id)}>
                          Düzenle
                        </button>
                      </div>
                    );
                  })
              : list.map((x) => (
                  <div key={x.id} className="entry">
                    <img className="thumb" src={x.image} alt="" />
                    <div className="grow">
                      <b>{x.name}</b>
                      <small>
                        {categories.find((c) => c.id === x.categoryId)?.name} ·{" "}
                        {x.description}
                      </small>
                    </div>
                    <b>{x.price}</b>
                    <span className="badge">
                      {!x.active
                        ? "Gizli"
                        : !x.stock
                          ? "Tükendi"
                          : x.stock < 10
                            ? "Stok az"
                            : "Yayında"}
                    </span>
                    <form
                      className="flex gap-2 items-center"
                      action={async (data) => {
                        await saveStock(data);
                        tell(x.name + " stoku kaydedildi.");
                      }}
                    >
                      <input type="hidden" name="id" value={x.id} />
                      <input
                        key={x.stock}
                        style={{ width: 76 }}
                        type="number"
                        min="0"
                        max="9999999"
                        required
                        name="stock"
                        aria-label={x.name + " stok"}
                        defaultValue={x.stock}
                      />
                      <button className="underline">Kaydet</button>
                    </form>
                    <button className="tool" onClick={() => open(x.id)}>
                      Düzenle
                    </button>
                    <button
                      className="tool"
                      disabled={busy}
                      onClick={() => {
                        const d = new FormData();
                        d.set("mode", "visibility");
                        d.set("id", x.id);
                        d.set("active", String(!x.active));
                        submit(d);
                      }}
                    >
                      {x.active ? "Gizle" : "Yayınla"}
                    </button>
                  </div>
                ))}
            {(category
              ? !categories.some((x) => match(x.name + " " + x.slug))
              : !list.length) && <p>Eşleşen kayıt yok.</p>}
          </article>
        </>
      )}
    </>
  );
}
