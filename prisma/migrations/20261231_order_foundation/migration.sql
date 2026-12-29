BEGIN;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "isTest" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "recipientEmail" TEXT NOT NULL,
ADD COLUMN     "recipientName" TEXT NOT NULL,
ADD COLUMN     "recipientPhone" TEXT NOT NULL,
ALTER COLUMN "number" SET DEFAULT ('AK-'::text || upper(left(replace((gen_random_uuid())::text, '-'::text, ''::text), 12))),
ALTER COLUMN "status" SET DEFAULT 'Sipariş alındı',
ALTER COLUMN "payment" SET DEFAULT 'Ödeme bekleniyor',
ALTER COLUMN "method" SET DEFAULT 'iyzico',
ALTER COLUMN "delivery" SET DEFAULT 'DHL Kargo',
ALTER COLUMN "slot" SET DEFAULT '',
ALTER COLUMN "branch" SET DEFAULT '';

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "productId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "OrderStatusHistory" (
    "id" SERIAL NOT NULL,
    "orderId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrderStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdminSession" (
    "tokenHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdminSession_pkey" PRIMARY KEY ("tokenHash")
);

-- CreateIndex
CREATE INDEX "OrderStatusHistory_orderId_id_idx" ON "OrderStatusHistory"("orderId", "id");

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderStatusHistory" ADD CONSTRAINT "OrderStatusHistory_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "Order"
  ADD CONSTRAINT "Order_delivery_check" CHECK ("delivery" = 'DHL Kargo'),
  ADD CONSTRAINT "Order_fee_check" CHECK ("feeKurus" >= 0),
  ADD CONSTRAINT "Order_payment_check" CHECK (
    ("isTest" AND "method" = 'Test' AND "payment" = 'Test ödemesi') OR
    (NOT "isTest" AND "method" = 'iyzico' AND "payment" IN
      ('Ödeme bekleniyor', 'Ödendi', 'Ödeme başarısız', 'İade edildi'))
  );
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_amount_check"
  CHECK ("quantity" > 0 AND "priceKurus" >= 0);
ALTER TABLE "Product" ADD CONSTRAINT "Product_stock_check" CHECK ("stock" >= 0);

-- Record the initial state and each subsequent transition in the same transaction.
CREATE FUNCTION public.record_order_stage() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  stages CONSTANT text[] := ARRAY['Sipariş alındı','Hazırlanıyor','Paketlendi','Kargoya verildi','Teslim edildi'];
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> stages[1] THEN
      RAISE EXCEPTION 'Geçersiz başlangıç durumu' USING ERRCODE = '23514';
    END IF;
  ELSE
    IF NEW.status = OLD.status THEN RETURN NEW; END IF;
    IF NEW.status IS DISTINCT FROM stages[array_position(stages, OLD.status) + 1] THEN
      RAISE EXCEPTION 'Geçersiz sipariş durum geçişi' USING ERRCODE = '23514';
    END IF;
  END IF;
  INSERT INTO public."OrderStatusHistory" ("orderId", status) VALUES (NEW.id, NEW.status);
  RETURN NEW;
END $$;
CREATE TRIGGER order_stage_history AFTER INSERT OR UPDATE OF status ON "Order"
  FOR EACH ROW EXECUTE FUNCTION public.record_order_stage();

ALTER TABLE "OrderStatusHistory" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "AdminSession" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "OrderStatusHistory", "AdminSession" FROM anon, authenticated, PUBLIC;
REVOKE ALL ON FUNCTION public.record_order_stage() FROM anon, authenticated, PUBLIC;
COMMIT;
