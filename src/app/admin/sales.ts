export const money = (n: number) => "₺" + n.toLocaleString("tr-TR");
export const methods = ["Kredi kartı", "Teslimde nakit", "Havale"];
export const stages = [
  "Yeni",
  "Onaylandı",
  "Hazırlanıyor",
  "Paketleniyor",
  "Hazır",
  "Yolda",
  "Teslim edildi",
  "İptal",
];
