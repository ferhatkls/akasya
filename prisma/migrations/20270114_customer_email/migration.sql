BEGIN;
ALTER TABLE "Customer" ADD COLUMN "emailVerifiedAt" TIMESTAMP(3);
ALTER TABLE "Order" ADD COLUMN "trackingNumber" TEXT;
CREATE TABLE "CustomerEmailToken" (
  "digest" TEXT PRIMARY KEY,
  "customerId" TEXT NOT NULL REFERENCES "Customer"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  "purpose" TEXT NOT NULL,
  "target" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3) NOT NULL
);
CREATE UNIQUE INDEX "CustomerEmailToken_customerId_purpose_key" ON "CustomerEmailToken"("customerId","purpose");
ALTER TABLE "CustomerEmailToken" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "CustomerEmailToken" FROM anon, authenticated, PUBLIC;
COMMIT;
