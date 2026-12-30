"use server";
import { requireAdmin } from "@/lib/admin";
import { sendTestMail, testMail } from "@/lib/resend";
import { headers } from "next/headers";
export async function testResend() {
  await requireAdmin();
  if ((await headers()).get("origin") !== "http://localhost:3188")
    return "Yerel erişim gerekli.";
  const error = await sendTestMail(
    testMail,
    "akasya-connection-" + Math.floor(Date.now() / 60000),
  );
  return (
    error ||
    "Resend test e-postasını kabul etti. Gelen kutunuzu ve spam klasörünü kontrol edin."
  );
}
