"use server";
import { startAdminSession, endAdminSession } from "@/lib/admin";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

export async function adminLogin(_: string, data: FormData) {
  try {
    return await startAdminSession(
      String(data.get("email") ?? "")
        .trim()
        .toLowerCase(),
      String(data.get("password") ?? ""),
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientInitializationError ||
      (error instanceof Prisma.PrismaClientKnownRequestError &&
        ["P1001", "P1002", "P2024"].includes(error.code))
    )
      return "Veritabanına şu anda ulaşılamıyor. Lütfen biraz sonra tekrar deneyin.";
    throw error;
  }
}
export async function adminLogout() {
  await endAdminSession();
  redirect("/admin-giris");
}
