import { readdir } from "node:fs/promises";
import { join } from "node:path";
export async function pageImages() {
  const files = await readdir(join(process.cwd(), "public", "images"), {
    recursive: true,
  });
  return files
    .filter((f) => /\.webp$/i.test(f))
    .map((f) => "/images/" + f.replaceAll("\\", "/"))
    .sort();
}
