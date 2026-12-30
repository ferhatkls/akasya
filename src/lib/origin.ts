import "server-only";
import { headers } from "next/headers";

export const localHost = "localhost:3188";
export const localOrigin = "http://" + localHost;

function fallbackOrigin() {
  const site = process.env.SITE_URL?.trim().replace(/\/$/, "");
  if (site) return site;
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (prod) return "https://" + prod;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return "https://" + vercel;
  return localOrigin;
}

export async function requestOrigin() {
  try {
    const h = await headers();
    const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "")
      .split(",")[0]
      .trim();
    if (host) {
      const proto =
        host === localHost ||
        host.startsWith("localhost:") ||
        host.startsWith("127.0.0.1:")
          ? "http"
          : (h.get("x-forwarded-proto") ?? "https").split(",")[0].trim();
      return proto + "://" + host;
    }
  } catch {
    // Called outside an active request context (e.g. background after() callback)
  }
  return fallbackOrigin();
}

export async function isLocalHost() {
  const h = await headers();
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "")
    .split(",")[0]
    .trim();
  if (process.env.NODE_ENV === "development") return host === localHost;
  return !!host;
}

export async function isLocalOrigin() {
  const origin = (await headers()).get("origin");
  if (!origin) return false;
  return origin === (await requestOrigin());
}
