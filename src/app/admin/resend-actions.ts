"use server";
import { requireAdmin } from "@/lib/admin";
import { isLocalOrigin } from "@/lib/origin";
import { sendTestMail, testMail } from "@/lib/resend";
export async function testResend() {
  await requireAdmin();
  if (!(await isLocalOrigin())) return "Yerel erişim gerekli.";
  const error = await sendTestMail(
    testMail,
    "akasya-connection-" + Math.floor(Date.now() / 60000),
  );
  return (
    error ||
    "Resend test e-postasını kabul etti. Gelen kutunuzu ve spam klasörünü kontrol edin."
  );
}
