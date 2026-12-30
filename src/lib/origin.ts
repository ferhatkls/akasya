import "server-only";
import { headers } from "next/headers";

export const localHost = "localhost:3188";
export const localOrigin = "http://" + localHost;

export async function isLocalHost() {
  return (
    process.env.NODE_ENV === "development" &&
    (await headers()).get("host") === localHost
  );
}

export async function isLocalOrigin() {
  return (await headers()).get("origin") === localOrigin;
}
