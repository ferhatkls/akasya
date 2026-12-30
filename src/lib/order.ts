// Keep these labels in sync with the constraints in the order foundation migration.
export const orderStages = [
  "Sipariş alındı",
  "Hazırlanıyor",
  "Paketlendi",
  "Kargoya verildi",
  "Teslim edildi",
] as const;
export const cancelledStage = "İptal edildi";
export const allOrderStages = [...orderStages, cancelledStage] as const;
export const productionStages = orderStages.slice(0, 3);
export const trackingPattern = /^[a-zA-Z0-9-]{4,50}$/;
export const paymentStates = {
  pending: "Ödeme bekleniyor",
  paid: "Ödendi",
  failed: "Ödeme başarısız",
  refunded: "İade edildi",
  test: "Test ödemesi",
  manual: "Ödeme takibi yok",
} as const;
export const carrier = "DHL Kargo";
export const orderMethods = ["iyzico", "iyzico Sandbox", "Test", "Telefon"];

export const actionablePayments = [
  paymentStates.paid,
  paymentStates.test,
  paymentStates.manual,
];
export const dhlTracking = "https://www.dhl.com/tr-tr/home/tracking.html";
export type ShippingRules = {
  minimumKurus: number;
  feeKurus: number;
  freeFromKurus: number | null;
};
export function shippingFee(subtotal: number, rules: ShippingRules) {
  return rules.freeFromKurus !== null && subtotal >= rules.freeFromKurus
    ? 0
    : rules.feeKurus;
}
