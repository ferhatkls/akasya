BEGIN;
CREATE TABLE "ShippingSettings" (
  "id" INTEGER PRIMARY KEY DEFAULT 1 CHECK ("id" = 1),
  "minimumKurus" INTEGER NOT NULL DEFAULT 0 CHECK ("minimumKurus" >= 0),
  "feeKurus" INTEGER NOT NULL DEFAULT 5000 CHECK ("feeKurus" >= 0),
  "freeFromKurus" INTEGER DEFAULT 50000 CHECK ("freeFromKurus" >= 0),
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "ShippingSettings" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "ShippingSettings" FROM anon, authenticated, PUBLIC;
INSERT INTO "ShippingSettings" DEFAULT VALUES;
COMMIT;
