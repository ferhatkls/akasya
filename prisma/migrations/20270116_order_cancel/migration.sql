BEGIN;

CREATE OR REPLACE FUNCTION public.record_order_stage() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $$
DECLARE
  stages CONSTANT text[] := ARRAY['Sipariş alındı','Hazırlanıyor','Paketlendi','Kargoya verildi','Teslim edildi'];
  cancelled CONSTANT text := 'İptal edildi';
  pos integer;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status <> stages[1] THEN
      RAISE EXCEPTION 'Geçersiz başlangıç durumu' USING ERRCODE = '23514';
    END IF;
  ELSE
    IF NEW.status = OLD.status THEN RETURN NEW; END IF;
    pos := array_position(stages, OLD.status);
    IF pos IS NULL THEN
      RAISE EXCEPTION 'Geçersiz sipariş durum geçişi' USING ERRCODE = '23514';
    END IF;
    IF NEW.status = cancelled THEN
      IF pos > 3 THEN
        RAISE EXCEPTION 'Kargoya verilen sipariş iptal edilemez' USING ERRCODE = '23514';
      END IF;
    ELSIF NEW.status IS DISTINCT FROM stages[pos + 1] THEN
      RAISE EXCEPTION 'Geçersiz sipariş durum geçişi' USING ERRCODE = '23514';
    END IF;
  END IF;
  INSERT INTO public."OrderStatusHistory" ("orderId", status) VALUES (NEW.id, NEW.status);
  RETURN NEW;
END $$;

REVOKE ALL ON FUNCTION public.record_order_stage() FROM anon, authenticated, PUBLIC;

COMMIT;
