import "server-only";
import { cache } from "react";
import { db } from "./db";
export const storeSettings = cache(() =>
  db.storeSettings.findUniqueOrThrow({ where: { id: 1 } }),
);
