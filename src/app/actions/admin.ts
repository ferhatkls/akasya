"use server";
import { startAdminSession, endAdminSession } from "@/lib/admin";
import { redirect } from "next/navigation";

export async function adminLogin(_: string, data: FormData) {
  return startAdminSession(
    String(data.get("email") ?? "")
      .trim()
      .toLowerCase(),
    String(data.get("password") ?? ""),
  );
}
export async function adminLogout() {
  await endAdminSession();
  redirect("/admin-giris");
}
