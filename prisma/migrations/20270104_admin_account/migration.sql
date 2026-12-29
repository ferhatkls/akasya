BEGIN;
CREATE TABLE "AdminAccount" (
 "id" INTEGER PRIMARY KEY DEFAULT 1 CHECK ("id" = 1),
 "email" TEXT NOT NULL,
 "passwordHash" TEXT NOT NULL,
 "secret" TEXT,
 "recoveryHash" TEXT,
 "lastStep" INTEGER NOT NULL DEFAULT -1,
 "version" INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX "AdminAccount_email_key" ON "AdminAccount"("email");
ALTER TABLE "AdminAccount" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "AdminAccount" FROM anon, authenticated, PUBLIC;
COMMIT;
