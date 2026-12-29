export const money = (n: number) => "₺" + n.toLocaleString("tr-TR");
export { orderMethods as methods, orderStages as stages } from "@/lib/order";
