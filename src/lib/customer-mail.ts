import "server-only";
import { after } from "next/server";
import { randomBytes, randomUUID } from "node:crypto";
import { db, price } from "./db";
import { hash } from "./customer";
import { sendTestMail, mailReady } from "./resend";
import { dhlTracking } from "./order";
import { requestOrigin } from "./origin";

export function matchesInbox(email: string) {
  return email === process.env.RESEND_TEST_EMAIL?.trim().toLowerCase();
}
export function canVerify(_email?: string, _customerId?: string | null) {
  return mailReady();
}
const titles = {
  register: "Üyeliğinizi tamamlayın",
  reset: "Şifrenizi yenileyin",
  change: "Yeni e-posta adresinizi doğrulayın",
  verify: "E-posta adresinizi doğrulayın",
};
export async function requestLink(
  purpose: keyof typeof titles,
  target: string,
  customerId: string | null,
  next = "hesabim",
) {
  if (!canVerify(target, customerId))
    return "Bu hesap için e-posta doğrulaması kullanılamıyor.";
  const token = randomBytes(32).toString("hex"),
    digest = hash(token);
  const minutes = purpose === "reset" ? 15 : 30;
  const recent = "Yeni bağlantı istemeden önce bir dakika bekleyin.";
  try {
    const issued = await db.$transaction(async (tx) => {
      const existing = await tx.customerEmailToken.findMany({
        where: {
          purpose,
          OR: [{ target }, ...(customerId ? [{ customerId }] : [])],
        },
      });
      if (existing.some((e) => e.createdAt.getTime() > Date.now() - 60000))
        return false;
      if (existing.length)
        await tx.customerEmailToken.deleteMany({
          where: { digest: { in: existing.map((e) => e.digest) } },
        });
      await tx.customerEmailToken.create({
        data: {
          purpose,
          target,
          customerId,
          digest,
          expiresAt: new Date(Date.now() + minutes * 60000),
        },
      });
      return true;
    });
    if (!issued) return recent;
  } catch {
    return "Bağlantı oluşturulamadı. Lütfen daha sonra tekrar deneyin.";
  }
  const title = titles[purpose];
  const baseOrigin = await requestOrigin();
  const destination =
    next === "odeme" || next === "iletisim" || next === "favoriler"
      ? next
      : "hesabim";
  const error = await sendTestMail(
    {
      subject: "Akasya · " + title,
      title,
      paragraphs: [
        "Hesap · " + target,
        "Aşağıdaki bağlantı " +
          minutes +
          " dakika boyunca geçerlidir ve yalnızca bir kez kullanılabilir.",
        "Bu işlemi siz başlatmadıysanız e-postayı dikkate almayın.",
      ],
      link: {
        title,
        url:
          baseOrigin +
          "/eposta?islem=" +
          purpose +
          "&next=" +
          destination +
          "#" +
          token,
      },
    },
    "customer-link-" + randomUUID(),
  );
  if (error) {
    await db.customerEmailToken.deleteMany({ where: { digest } });
    return error;
  }
  return "";
}
function background(job: () => Promise<string>) {
  if (!mailReady()) return;
  after(async () => {
    try {
      const error = await job();
      if (error) console.error("Müşteri bildirimi", error);
    } catch {
      console.error("Müşteri bildirimi hazırlanamadı.");
    }
  });
}
export function accountNotice(
  email: string,
  event: "welcome" | "password" | "email",
) {
  if (!mailReady()) return;
  const [title, body] = {
    welcome: [
      "Akasya’ya hoş geldiniz",
      "Üyeliğiniz tamamlandı. Artık siparişlerinizi ve favorilerinizi hesabınızdan takip edebilirsiniz.",
    ],
    password: [
      "Şifreniz değiştirildi",
      "Hesap şifreniz yenilendi. Bu işlemi siz yapmadıysanız bizimle hemen iletişime geçin.",
    ],
    email: [
      "E-posta adresiniz değiştirildi",
      "Hesabınızın e-posta adresi güncellendi. Bu işlemi siz yapmadıysanız bizimle hemen iletişime geçin.",
    ],
  }[event];
  const baseOrigin = requestOrigin();
  background(async () =>
    sendTestMail(
      {
        title,
        subject: "Akasya · " + title,
        paragraphs: ["Hesap · " + email, body],
        link: { title: "Hesabım", url: (await baseOrigin) + "/hesabim" },
      },
      "customer-" + event + "-" + randomUUID(),
    ),
  );
}
export function orderNotice(number: string, stage: number) {
  if (![0, 1, 3, 4].includes(stage)) return;
  const baseOrigin = requestOrigin();
  background(async () => {
    const order = await db.order.findUnique({
      where: { number },
      select: {
        customerId: true,
        method: true,
        isTest: true,
        trackingNumber: true,
        feeKurus: true,
        items: { select: { name: true, quantity: true, priceKurus: true } },
      },
    });
    if (!order?.customerId || order.method === "Telefon" || !order.isTest)
      return "";
    const heading = [
      "Siparişinizi aldık",
      "Siparişiniz hazırlanıyor",
      "",
      "Siparişiniz kargoya verildi",
      "Siparişiniz teslim edildi",
    ][stage];
    const paragraphs = ["Sipariş numarası · " + number];
    if (stage === 0) {
      const total = order.items.reduce(
        (n, p) => n + p.quantity * p.priceKurus,
        order.feeKurus,
      );
      paragraphs.push(
        order.items
          .map(
            (p) =>
              p.quantity +
              " × " +
              p.name +
              " · " +
              price(p.priceKurus * p.quantity),
          )
          .join("\n"),
        "DHL Kargo · " + price(order.feeKurus) + "\nToplam · " + price(total),
      );
    }
    if (stage === 1)
      paragraphs.push(
        "Ürünlerinizi hazırlamaya başladık. Kargoya verdiğimizde sizi bilgilendireceğiz.",
      );
    if (stage === 3)
      paragraphs.push(
        order.trackingNumber
          ? "DHL takip numarası · " + order.trackingNumber
          : "Paketiniz DHL Kargo’ya teslim edildi.",
      );
    if (stage === 4)
      paragraphs.push(
        "Akasya’yı tercih ettiğiniz için teşekkür ederiz. Afiyet olsun!",
      );
    return sendTestMail(
      {
        subject: "Akasya · " + heading + " · " + number,
        title: heading,
        paragraphs,
        link:
          stage === 3
            ? { title: "DHL’de takip et", url: dhlTracking }
            : {
                title: "Siparişimi görüntüle",
                url:
                  (await baseOrigin) +
                  "/hesabim?bolum=siparisler&siparis=" +
                  encodeURIComponent(number),
              },
      },
      "order-" + number + "-" + stage,
    );
  });
}

export function orderCancelNotice(number: string) {
  const baseOrigin = requestOrigin();
  background(async () => {
    const order = await db.order.findUnique({
      where: { number },
      select: { customerId: true, method: true, isTest: true },
    });
    if (!order?.customerId || order.method === "Telefon" || !order.isTest)
      return "";
    return sendTestMail(
      {
        subject: "Akasya · Siparişiniz iptal edildi · " + number,
        title: "Siparişiniz iptal edildi",
        paragraphs: [
          "Sipariş numarası · " + number,
          "Siparişiniz iptal edildi. Sorularınız için bizimle iletişime geçebilirsiniz.",
        ],
        link: {
          title: "Siparişimi görüntüle",
          url:
            (await baseOrigin) +
            "/hesabim?bolum=siparisler&siparis=" +
            encodeURIComponent(number),
        },
      },
      "order-" + number + "-cancelled",
    );
  });
}
