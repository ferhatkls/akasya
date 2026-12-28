import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const catalog = [
  {
    name: "Ekşi Mayalı Köy Ekmeği",
    description: "850 gr · Taş fırın",
    price: "₺95,00",
    image: "/images/products/ekmek/koy-ekmegi.webp",
    category: "ekmek",
    badge: "Çok Satan",
  },
  {
    name: "Tam Buğdaylı Çavdar",
    description: "700 gr · Yüksek lifli",
    price: "₺75,00",
    image: "/images/products/ekmek/koy-ekmegi.webp",
    category: "ekmek",
  },
  {
    name: "Taş Fırın Susamlı Simit",
    description: "4'lü Paket · Pekmezli",
    price: "₺80,00",
    image: "/images/products/simit/susamli-simit.webp",
    category: "simit-pogaca",
    badge: "Sıcak",
  },
  {
    name: "Dereotlu Peynirli Poğaça",
    description: "4'lü Paket · Tereyağlı",
    price: "₺110,00",
    image: "/images/products/simit/susamli-simit.webp",
    category: "simit-pogaca",
  },
  {
    name: "Ispanaklı Su Böreği",
    description: "500 gr · El açması yufka",
    price: "₺240,00",
    image: "/images/products/borek/su-boregi.webp",
    category: "borek",
  },
  {
    name: "Kayısılı Fıstıklı Pasta",
    description: "6–8 Kişilik · Vanilyalı krema",
    price: "₺680,00",
    image: "/images/products/pasta/kayisili-pasta.webp",
    category: "pasta",
  },
  {
    name: "Antep Fıstıklı Baklava",
    description: "500 gr · Sade yağlı",
    price: "₺340,00",
    image: "/images/products/tatli/baklava.webp",
    category: "tatli",
  },
  {
    name: "Tereyağlı Tahinli Kurabiye",
    description: "350 gr · Kutu",
    price: "₺165,00",
    image: "/images/products/kurabiye/tahinli-kurabiye.webp",
    category: "kurabiye",
  },
];

const categories = {
  ekmek: "Ekmek",
  "simit-pogaca": "Simit & Poğaça",
  borek: "Börek",
  pasta: "Pasta",
  tatli: "Tatlı",
  kurabiye: "Kurabiye",
};
catalog.push({
  name: "Kayısılı & Bademli Galette Tart",
  description: "Taze kayısı, badem kreması ve tereyağlı tart hamuru.",
  image: "/images/products/tatli/kayisili-tart.webp",
  price: "₺340,00",
  category: "tatli",
});
const slugs = [
  "koy-ekmegi",
  "cavdar",
  "simit",
  "pogaca",
  "su-boregi",
  "kayisili-pasta",
  "baklava",
  "tahinli-kurabiye",
  "kayisili-tart",
];
try {
  await db.$transaction(
    async (tx) => {
      for (const [position, slug] of Object.keys(categories).entries()) {
        await tx.category.upsert({
          where: { slug },
          update: {},
          create: { slug, name: categories[slug], position },
        });
      }
      for (const [position, { category, price, ...p }] of catalog.entries()) {
        const slug = slugs[position];
        await tx.product.upsert({
          where: { slug },
          update: {},
          create: {
            ...p,
            slug,
            position,
            priceKurus: Number(price.replace(/[^0-9]/g, "")),
            stock: [32, 18, 45, 7, 16, 4, 12, 28, 15][position],
            featured: [0, 2, 4, 7].includes(position),
            seasonal: slug === "kayisili-tart",
            category: { connect: { slug: category } },
          },
        });
      }
    },
    { timeout: 30000 },
  );
  console.log("Catalog ready");
} catch (e) {
  console.error(e.code || "seed failed");
  process.exitCode = 1;
} finally {
  await db.$disconnect();
}
