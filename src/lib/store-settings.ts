import { unstable_cache } from "next/cache";
import "server-only";
import { cache } from "react";
import { db } from "./db";
export const storeSettings = cache(
  unstable_cache(
    async () => db.storeSettings.findUniqueOrThrow({ where: { id: 1 } }),
    ["store-settings"],
    { tags: ["store-settings"], revalidate: 300 },
  ),
);
