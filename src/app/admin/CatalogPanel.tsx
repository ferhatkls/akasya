"use client";
import { useConfirmation } from "@/components/ui/NoticeProvider";
import ImagePicker from "./ImagePicker";
import { useState, useTransition } from "react";
import type { Product } from "@/types/product";
import type { Category } from "@prisma/client";
import { Stats } from "./Operations";

import { saveCatalog } from "./catalog-actions";
import { saveStock } from "./stock";
type Data = { products: Product[]; categories: Category[] };
function DeleteCategory({
  source,
  items,
  others,
  busy,
  submit,
}: {
  source: Category;
  items: Product[];
  others: Category[];
  busy: boolean;
  submit: (data: FormData) => void;
}) {
  const [open, show] = useState(false);
  const [target, pick] = useState("");
  const ask = useConfirmation();
  async function remove(action: "empty" | "move" | "archive" | "delete") {
    const destination = others.find((c) => c.id === target);
    if (action === "move" && !destination) return;
    const summary =
      action === "move"
        ? items.length +
          " ürün “" +
          destination?.name +
          "” kategorisine taşınacak. "
        : action === "archive"
          ? items.length + " ürün yayından kaldırılıp arşivlenecek. "
          : action === "delete"
            ? items.length +
              " ürün sepet ve favori kayıtlarıyla birlikte kalıcı olarak silinecek. Bu işlem geri alınamaz. "
            : "";
    if (
      !(await ask({
        title: "Kategori silinsin mi?",
        action: "Kategoriyi sil",
        message:
          summary + "“" + source.name + "” kategorisi kalıcı olarak silinecek.",
      }))
    )
      return;
    const data = new FormData();
    data.set("mode", "delete-category");
    data.set("id", source.id);
    data.set("name", source.name);
    data.set("slug", source.slug);
    data.set("action", action);
    data.set("target", target);
    for (const item of items) data.append("productId", item.id);
    submit(data);
  }
  if (!open)
    return (
      <button
        type="button"
        disabled={busy}
        className="tool"
        onClick={() => (items.length ? show(true) : remove("empty"))}
      >
        Kategoriyi sil
      </button>
    );
  return (
    <section className="w-full rounded-xl border p-4 space-y-3">
      <p role="alert">
        <b>
          “{source.name}” kategorisine bağlı {items.length} ürün var.
        </b>
      </p>
      <p>{items.map((p) => p.name).join(", ")}</p>
      {others.length ? (
        <>
          <label>
            Ürünleri başka kategoriye taşı
            <select
              aria-label="Hedef kategori"
              value={target}
              onChange={(e) => pick(e.target.value)}
              disabled={busy}
            >
              <option value="">Hedef kategori seçin</option>
              {others.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="tool primary"
            disabled={!target || busy}
            onClick={() => remove("move")}
          >
            Taşı ve kategoriyi sil
          </button>
        </>
      ) : (
        <p>Taşımak için önce başka bir kategori oluşturun.</p>
      )}
      <div className="border-t pt-3 space-y-2">
        <p>
          Ürünler ve stokları arşivde korunur. Tekrar satışa açmak için yeni bir
          kategori seçebilirsiniz.
        </p>
        <button
          type="button"
          className="tool"
          disabled={busy}
          onClick={() => remove("archive")}
        >
          Ürünleri yayından kaldır ve kategoriyi sil
        </button>
      </div>
      <div className="border-t pt-3 space-y-2">
        <p>
          Sipariş geçmişi olan ürünler varsa silme işlemi tamamen durdurulur.
        </p>
        <button
          type="button"
          className="tool"
          style={{ color: "#a32626" }}
          disabled={busy}
          onClick={() => remove("delete")}
        >
          Ürünleri ve kategoriyi kalıcı olarak sil
        </button>
      </div>
      <button
        type="button"
        className="tool"
        disabled={busy}
        onClick={() => {
          show(false);
          pick("");
        }}
      >
        Silmekten vazgeç
      </button>
    </section>
  );
}
function ExportProducts({ products }: Pick<Data, "products">) {
  const header = "urun;kategori;fiyat;stok;adres";
  const file = (s: string) =>
    "data:text/csv;charset=utf-8," + encodeURIComponent("\uFEFF" + s);
  return (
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
  );
}
export default function CatalogPanel({
  products,
  categories,
  category,
  images,
  initialProduct,
  low,
  threshold,
  query,
}: Data & {
  category: boolean;
  images: string[];
  initialProduct?: string;
  low: boolean;
  threshold: number;
  query: string;
}) {
  const [q, search] = useState(query),
    [group, filter] = useState(""),
    [state, status] = useState(""),
    [only, limit] = useState(low),
    [editing, edit] = useState(
      products.find((x) => x.id === initialProduct)?.id ?? "",
    ),
    [msg, tell] = useState(""),
    [busy, start] = useTransition();
  const p = products.find((x) => x.id === editing),
    selectedCategory = categories.find((c) => c.id === editing),
    current = category ? selectedCategory : p;
  const match = (name: string) =>
    name.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr").trim());
  const list = products.filter(
    (x) =>
      match(x.name + " " + x.slug) &&
      (!group || x.categoryId === group) &&
      (!state ||
        (state === "archive"
          ? !x.categoryId
          : x.active === (state === "live"))) &&
      (!only || x.stock < threshold),
  );
  const linked = (id: string) => products.filter((x) => x.categoryId === id);
  const fallback = (id: string) =>
    products.find((p) => p.categoryId === id && p.active)?.image ??
    "/images/logo/akasya.svg";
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
      tell(
        error ||
          (data.get("mode") === "delete-category"
            ? "Kategori silindi."
            : "Değişiklikler kaydedildi."),
      );
      if (!error) edit("");
    });
  }
  return (
    <>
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
                "Stok az": products.filter((x) => x.stock < threshold).length,
              }
        }
      />
      <div className="tools">
        <button className="tool primary" onClick={() => open("new")}>
          + Yeni {category ? "kategori" : "ürün"}
        </button>
        {!category && <ExportProducts products={products} />}
        {editing && (
          <button className="tool" onClick={() => open("")}>
            Listeye dön
          </button>
        )}
      </div>
      {msg && <p role="status">{msg}</p>}
      {editing ? (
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
              {category && (
                <>
                  <label>
                    <input
                      type="checkbox"
                      name="showOnHome"
                      defaultChecked={selectedCategory?.showOnHome ?? false}
                    />{" "}
                    Ana sayfada göster
                    <small>
                      Bu seçim yalnızca ana sayfadaki Kategoriler bölümünü
                      etkiler.
                    </small>
                  </label>
                  <ImagePicker
                    label="Kategori görseli"
                    value={selectedCategory?.image ?? ""}
                    fallback={fallback(editing)}
                    images={[
                      ...images,
                      ...products.map((p) => p.image),
                      ...categories.map((c) => c.image ?? ""),
                    ]}
                  />
                </>
              )}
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
                    {p && (
                      <input
                        type="hidden"
                        name="originalStock"
                        value={p.stock}
                      />
                    )}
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
                  <ImagePicker
                    label="Ürün görseli"
                    value={p?.image}
                    images={products.map((x) => x.image)}
                  />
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
            {!category && (
              <details className="my-4" open>
                <summary className="cursor-pointer font-semibold">
                  Ürün bilgileri ve SEO
                </summary>
                <p className="hint">
                  Yalnızca doğrulanmış bilgileri girin. Boş bırakılan ürün
                  bilgileri mağazada gösterilmez.
                </p>
                <div className="fields">
                  <label>
                    İçindekiler
                    <textarea
                      name="ingredients"
                      rows={3}
                      maxLength={3000}
                      defaultValue={p?.ingredients ?? ""}
                    />
                  </label>
                  <label>
                    Alerjen bilgisi
                    <textarea
                      name="allergens"
                      rows={3}
                      maxLength={1000}
                      defaultValue={p?.allergens ?? ""}
                    />
                  </label>
                  <label className="wide">
                    Saklama koşulları
                    <textarea
                      name="storage"
                      maxLength={1500}
                      defaultValue={p?.storage ?? ""}
                    />
                  </label>
                  <label>
                    Meta başlık
                    <input
                      name="metaTitle"
                      maxLength={160}
                      defaultValue={p?.metaTitle ?? ""}
                      placeholder={p?.name ?? "Ürün adı"}
                    />
                  </label>
                  <label>
                    Meta açıklama
                    <textarea
                      name="metaDescription"
                      maxLength={320}
                      defaultValue={p?.metaDescription ?? ""}
                      placeholder="Ürün açıklaması"
                    />
                  </label>
                </div>
              </details>
            )}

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
                <DeleteCategory
                  source={current as Category}
                  items={linked(current.id)}
                  others={categories.filter((c) => c.id !== current.id)}
                  busy={busy}
                  submit={submit}
                />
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
                  <option value="archive">Arşivde</option>
                </select>
                <label>
                  <input
                    type="checkbox"
                    checked={only}
                    onChange={(e) => limit(e.target.checked)}
                  />{" "}
                  {threshold} adetten az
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
                        <img
                          className="thumb"
                          alt=""
                          src={x.image || fallback(x.id)}
                        />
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
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            aria-label={x.name + " ana sayfada göster"}
                            checked={x.showOnHome}
                            disabled={busy}
                            onChange={(e) => {
                              const data = new FormData();
                              data.set("mode", "home-visibility");
                              data.set("id", x.id);
                              data.set("showOnHome", String(e.target.checked));
                              submit(data);
                            }}
                          />{" "}
                          Ana sayfada göster
                        </label>
                        <button
                          disabled={busy}
                          className="tool"
                          onClick={() => open(x.id)}
                        >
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
                        {categories.find((c) => c.id === x.categoryId)?.name ??
                          "Arşivde"}{" "}
                        · {x.description}
                      </small>
                    </div>
                    <b>{x.price}</b>
                    <span className="badge">
                      {!x.active
                        ? "Gizli"
                        : !x.stock
                          ? "Tükendi"
                          : x.stock < threshold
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
                        if (!x.categoryId) {
                          open(x.id);
                          return;
                        }
                        const d = new FormData();
                        d.set("mode", "visibility");
                        d.set("id", x.id);
                        d.set("active", String(!x.active));
                        submit(d);
                      }}
                    >
                      {!x.categoryId
                        ? "Kategori seç"
                        : x.active
                          ? "Gizle"
                          : "Yayınla"}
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
