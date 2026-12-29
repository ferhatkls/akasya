BEGIN;
CREATE TABLE "BlogPost" (
 "id" TEXT PRIMARY KEY,
 "title" TEXT NOT NULL,
 "slug" TEXT NOT NULL UNIQUE,
 "content" TEXT NOT NULL,
 "excerpt" TEXT NOT NULL,
 "category" TEXT NOT NULL,
 "image" TEXT NOT NULL,
 "live" BOOLEAN NOT NULL DEFAULT false,
 "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE "BlogPost" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "BlogPost" FROM anon, authenticated, PUBLIC;
INSERT INTO "BlogPost" ("id","title","slug","content","excerpt","category","image","live") VALUES
('blog-seed-0', 'Ekşi mayalı ekmek nasıl saklanır?', 'eksi-mayali-ekmek', '## İlk dilimi ne zaman kesmeli?

Fırından yeni çıkan bir somunun kabuğu çıtır olsa da içindeki buhar henüz dağılmamıştır. Sıcakken kesilen ekmeğin içi bıçağa yapışabilir. Ekmeği hava alabileceği bir ızgarada soğutun, ardından tırtıklı bir bıçakla kesmeye başlayın.

## Aynı gün yiyeceğiniz ekmek

Kahvaltıdan sonra kalan somunu kesik yüzü temiz bir ekmek tahtasına gelecek şekilde yerleştirin. Böylece iç kısmın havayla teması azalır. Kabuğun yumuşamaması için henüz ılıkken ekmeği kapalı bir poşete koymayın.

## Dilimleyerek saklama

Somunun bir kısmını daha sonra yiyecekseniz tamamen soğuduktan sonra dilimleyin. Dilimleri bir öğünde kullanacağınız miktarlara ayırın. Aralarına küçük parçalar hâlinde pişirme kâğıdı koyarsanız donmuş dilimleri ayırmak kolaylaşır. Dondurucuya uygun paketin havasını alın ve üzerine tarihi yazın.

## Kahvaltıdan önce

İhtiyacınız kadar dilimi çıkarıp ekmek kızartma makinesinin çözme ayarında ısıtın. Kalın dilimlerde dış yüzey hemen kızarırken orta kısım soğuk kalabilir. Bu durumda daha düşük ayarda biraz daha uzun süre ısıtın.', 'Ekşi mayalı ekmeğin kabuğunu ve iç dokusunu korumak için ilk kesimden dondurmaya kadar uygulayabileceğiniz pratik öneriler.', 'Ekmek', '/images/products/ekmek/koy-ekmegi.webp', true),
('blog-seed-1', 'Simit ve börekle kahvaltı sofrası nasıl kurulur?', 'kahvalti-icin-simit-ve-borek', '## Önce sofranın yıldızını seçin

Simit ağırlıklı bir kahvaltıda gevrek susam kabuğuna beyaz peynir, domates ve salatalık eşlik edebilir. Ispanaklı su böreğini merkeze alıyorsanız yanına taze yeşillikler ve birkaç zeytin koyarak daha sade bir tabak hazırlayabilirsiniz.

## Dört kişilik örnek sofra

Başlangıç için iki simidi dörder parçaya bölün. Dört küçük dilim böreği ayrı bir tabağa yerleştirin. Herkesin iki çeşit hamur işinden de tadabileceği bu düzeni, misafirlerinizin iştahına ve sofradaki diğer kahvaltılıklara göre genişletin.

## Çay demlenirken

Önce peynirleri ve sebzeleri masaya alın. Böreği dilimleyip simitleri en son bölün. Sıcak börekle simidi aynı kapalı sepete koyarsanız börekten çıkan buhar simidin kabuğunu yumuşatabilir. İki ayrı servis tabağı bu yüzden işe yarar.', 'Simit ve börek ağırlıklı bir kahvaltı hazırlarken çeşitleri dengelemek, porsiyonları planlamak ve servis sırasını belirlemek için öneriler.', 'Kahvaltı', '/images/products/simit/susamli-simit.webp', true),
('blog-seed-2', 'Çay saati için kurabiye tabağı hazırlama rehberi', 'cay-saati-kurabiye-tabagi', '## İki farklı doku seçin

Ağızda dağılan tahinli kurabiyeyi daha çıtır bir kurabiyeyle yan yana deneyin. İki farklı doku, aynı tabakta çok sayıda çeşit kullanmadan da misafirlerinize seçenek sunar.

## Meyveli bir eşlikçi ekleyin

Tahinli kurabiyenin kavruk tadını dengelemek için küçük dilimler hâlinde kayısılı tart servis edebilirsiniz. Tartın meyveli yüzeyinin kuru kurabiyelere değmemesi için küçük bir servis tabağı kullanın.

## Masaya bir kısmını çıkarın

Önce her çeşitten birkaç parça dizin. Büyük parçaları arkaya, küçükleri öne yerleştirin. Çay tazelendikçe tabağı tamamlamak, özellikle kırılgan kurabiyelerin üst üste yığılıp dağılmasını önler.', 'Tahinli kurabiyeden meyveli tarta, çayın yanında birbirini tamamlayan tatları seçmek ve sunmak için üç kolay fikir.', 'Çay saati', '/images/products/kurabiye/tahinli-kurabiye.webp', true);
COMMIT;
