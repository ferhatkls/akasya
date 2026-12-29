BEGIN;
CREATE TABLE "StoreSettings" (
 "id" INTEGER PRIMARY KEY DEFAULT 1 CHECK ("id"=1),
 "lowStock" INTEGER NOT NULL DEFAULT 10 CHECK ("lowStock" BETWEEN 0 AND 9999999),
 "announcement" TEXT NOT NULL DEFAULT '',
 "showAnnouncement" BOOLEAN NOT NULL DEFAULT false,
 "version" INTEGER NOT NULL DEFAULT 0
);
INSERT INTO "StoreSettings" DEFAULT VALUES;
CREATE TABLE "Activity" (
 "id" BIGSERIAL PRIMARY KEY,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "area" TEXT NOT NULL,
 "event" TEXT NOT NULL,
 "target" TEXT NOT NULL
);
CREATE INDEX "Activity_createdAt_idx" ON "Activity"("createdAt");
ALTER TABLE "StoreSettings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Activity" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "StoreSettings","Activity" FROM anon, authenticated, PUBLIC;

CREATE FUNCTION public.record_store_activity() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog, public AS $$
DECLARE
  area_name text := TG_ARGV[0];
  action_name text := CASE TG_OP WHEN 'INSERT' THEN 'Oluşturuldu' WHEN 'DELETE' THEN 'Silindi' ELSE 'Güncellendi' END;
  ref text := '';
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'Product' THEN
      ref := COALESCE(NEW.name,OLD.name);
      IF TG_OP='UPDATE' AND OLD.stock<>NEW.stock THEN
        action_name := 'Stok değişti · ' || OLD.stock || ' → ' || NEW.stock;
      ELSIF TG_OP='UPDATE' AND OLD.active<>NEW.active THEN
        action_name := CASE WHEN NEW.active THEN 'Yayınlandı' ELSE 'Yayından kaldırıldı' END;
      END IF;
    WHEN 'Category' THEN ref := COALESCE(NEW.name,OLD.name);
    WHEN 'Order' THEN
      ref := NEW.number;
      action_name := NEW.status;
      IF NEW."isTest" THEN ref := ref || ' (Test)'; END IF;
    WHEN 'AdminSession' THEN
      action_name := CASE WHEN TG_OP='INSERT' THEN 'Oturum açıldı' ELSE 'Oturum kaydı kaldırıldı' END;
    WHEN 'AdminAccount' THEN
      IF NEW."passwordHash" IS NOT DISTINCT FROM OLD."passwordHash" THEN RETURN NULL; END IF;
      action_name := 'Şifre değiştirildi';
    WHEN 'Customer' THEN
      ref := NEW.id;
      IF NEW.active<>OLD.active THEN
        action_name := CASE WHEN NEW.active THEN 'Etkinleştirildi' ELSE 'Pasife alındı' END;
      ELSIF NEW."adminNote" IS DISTINCT FROM OLD."adminNote" THEN action_name := 'Yönetici notu güncellendi';
      ELSE RETURN NULL; END IF;
    WHEN 'BlogPost' THEN ref := COALESCE(NEW.title,OLD.title);
    WHEN 'SitePage' THEN ref := NEW.slug;
    WHEN 'Review' THEN
      ref := NEW."itemId";
      action_name := CASE WHEN NEW.hidden THEN 'Yayından kaldırıldı' ELSE 'Yayınlandı' END;
    WHEN 'MessageReply' THEN ref := NEW."messageId"; action_name := 'Yanıt eklendi';
    WHEN 'Message' THEN
      ref := COALESCE(NEW.id,OLD.id);
      IF TG_OP='UPDATE' AND NEW.read=OLD.read THEN RETURN NULL; END IF;
    WHEN 'ShippingSettings' THEN ref := 'Kargo ve sipariş';
    WHEN 'StoreSettings' THEN ref := 'Duyuru ve stok sınırı';
    ELSE RETURN NULL;
  END CASE;
  INSERT INTO public."Activity" (area,event,target) VALUES (area_name,action_name,ref);
  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.record_store_activity() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER store_activity AFTER INSERT OR UPDATE OR DELETE ON "Product" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Ürün');
CREATE TRIGGER store_activity AFTER INSERT OR UPDATE OR DELETE ON "Category" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Kategori');
CREATE TRIGGER store_activity AFTER INSERT OR UPDATE OF status ON "Order" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Sipariş');
CREATE TRIGGER store_activity AFTER INSERT OR DELETE ON "AdminSession" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Yönetici oturumu');
CREATE TRIGGER store_activity AFTER UPDATE OF "passwordHash" ON "AdminAccount" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Güvenlik');
CREATE TRIGGER store_activity AFTER UPDATE OF active, "adminNote" ON "Customer" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Müşteri');
CREATE TRIGGER store_activity AFTER INSERT OR UPDATE OR DELETE ON "BlogPost" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Blog');
CREATE TRIGGER store_activity AFTER UPDATE ON "SitePage" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('İçerik');
CREATE TRIGGER store_activity AFTER UPDATE OF hidden ON "Review" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Yorum');
CREATE TRIGGER store_activity AFTER INSERT ON "MessageReply" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Mesaj');
CREATE TRIGGER store_activity AFTER INSERT OR UPDATE OR DELETE ON "Message" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Mesaj');
CREATE TRIGGER store_activity AFTER UPDATE ON "ShippingSettings" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Ayarlar');
CREATE TRIGGER store_activity AFTER UPDATE ON "StoreSettings" FOR EACH ROW EXECUTE FUNCTION public.record_store_activity('Ayarlar');
COMMIT;
