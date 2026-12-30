import PaymentResult from "../PaymentResult";
export const metadata = {
  title: "Ödeme başarısız",
  robots: { index: false, follow: false },
};
export default function Failure() {
  return <PaymentResult />;
}
