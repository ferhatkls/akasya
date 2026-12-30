BEGIN;
ALTER TABLE "Category" ADD COLUMN "showOnHome" BOOLEAN NOT NULL DEFAULT TRUE, ADD COLUMN "image" TEXT;
ALTER TABLE "Category" ALTER COLUMN "showOnHome" SET DEFAULT FALSE;
UPDATE "Category" SET "image" = '/images/categories/' || CASE WHEN slug='ekmek' THEN 'akasya-ekmekleri' ELSE slug END || '.webp'
WHERE slug IN ('ekmek','borek','pasta','kurabiye');
COMMIT;
