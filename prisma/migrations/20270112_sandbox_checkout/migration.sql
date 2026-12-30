BEGIN;
CREATE TABLE "SandboxCheckout" (
  "id" TEXT PRIMARY KEY,
  "tokenHash" TEXT NOT NULL UNIQUE,
  "customerId" TEXT NOT NULL,
  "draft" JSONB NOT NULL,
  "totalKurus" INTEGER NOT NULL CHECK ("totalKurus" > 0),
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "paymentId" TEXT UNIQUE,
  "orderNumber" TEXT UNIQUE
);
CREATE INDEX "SandboxCheckout_expiresAt_idx" ON "SandboxCheckout"("expiresAt");
ALTER TABLE "SandboxCheckout" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON "SandboxCheckout" FROM anon, authenticated;
COMMIT;
