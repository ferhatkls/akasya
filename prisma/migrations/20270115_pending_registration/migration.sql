BEGIN;
ALTER TABLE "CustomerEmailToken" ALTER COLUMN "customerId" DROP NOT NULL;
CREATE UNIQUE INDEX "CustomerEmailToken_target_purpose_key" ON "CustomerEmailToken"("target","purpose");
ALTER TABLE "CustomerEmailToken" ADD CONSTRAINT "CustomerEmailToken_purpose_check" CHECK (("customerId" IS NULL AND purpose='register') OR ("customerId" IS NOT NULL AND purpose IN ('reset','verify','change')));
COMMIT;
