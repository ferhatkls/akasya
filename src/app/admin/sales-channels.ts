import { cancelledStage, paymentStates } from "@/lib/order";

type Source = { isTest: boolean; method: string };
export function channelOf(o: Source) {
  return o.isTest ? "local" : o.method === "Telefon" ? "phone" : "online";
}
export function included(o: Source & { payment: string; status: string }) {
  return (
    o.status !== cancelledStage &&
    o.payment ===
      {
        online: paymentStates.paid,
        local: paymentStates.test,
        phone: paymentStates.manual,
      }[channelOf(o)]
  );
}
export function channels(sales: Source[]) {
  const live = sales.some((o) => channelOf(o) === "online");
  const local = sales.some((o) => o.isTest);
  return [
    { id: "online", title: "Online", visible: live || !local },
    { id: "local", title: live ? "Yerel" : "Online", visible: local },
    { id: "phone", title: "Telefon", visible: true },
  ].filter((c) => c.visible);
}
