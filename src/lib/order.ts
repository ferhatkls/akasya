// Keep these labels in sync with the constraints in the order foundation migration.
export const orderStages = [
  "Sipariş alındı",
  "Hazırlanıyor",
  "Paketlendi",
  "Kargoya verildi",
  "Teslim edildi",
] as const;
export const productionStages = orderStages.slice(0, 3);
export const paymentStates = {
  pending: "Ödeme bekleniyor",
  paid: "Ödendi",
  failed: "Ödeme başarısız",
  refunded: "İade edildi",
  test: "Test ödemesi",
} as const;
export const carrier = "DHL Kargo";
export const orderMethods = ["iyzico", "Test"];
