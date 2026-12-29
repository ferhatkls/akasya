BEGIN;
ALTER TABLE "Order" ALTER COLUMN "customerId" DROP NOT NULL,
  DROP CONSTRAINT "Order_payment_check",
  ADD CONSTRAINT "Order_payment_check" CHECK (
    ("customerId" IS NULL AND NOT "isTest" AND "method" = 'Telefon' AND "payment" = 'Ödeme takibi yok') OR
    ("customerId" IS NOT NULL AND (
      ("isTest" AND "method" = 'Test' AND "payment" = 'Test ödemesi') OR
      (NOT "isTest" AND "method" = 'iyzico' AND "payment" IN
        ('Ödeme bekleniyor', 'Ödendi', 'Ödeme başarısız', 'İade edildi'))
    ))
  );
COMMIT;
