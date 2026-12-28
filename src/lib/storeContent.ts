export const questions = [
  [
    "Fırınınız nerede?",
    "Niksar’da, Bengiler Mahallesi’nde Cumhuriyet Caddesi üzerindeyiz. Şube sayfamızdan yol tarifi alabilirsiniz.",
    "/subemiz",
    "Yol tarifi ve adres",
  ],
  [
    "Bugün hangi ürünler var?",
    "Ürünler sayfasında “Yalnızca stokta olanlar” seçeneğini işaretleyin. Fırın tezgâhındaki güncel çeşitleri ve çıkış saatlerini telefonla da sorabilirsiniz.",
    "/urunler?stock=on",
    "Stoktaki ürünler",
  ],
  [
    "İnternet sitesinden sipariş verebilir miyim?",
    "Site şu anda demo aşamasında. Ürünleri inceleyebilir ve sepet oluşturabilirsiniz. Gerçek sipariş ve ödeme alınmıyor. Sipariş talepleriniz için fırınımızla iletişime geçin.",
    "/iletisim",
    "Bize ulaşın",
  ],
  [
    "Pasta yazısı ekleyebilir miyim?",
    "İstediğiniz yazıyı, kişi sayısını ve teslim almak istediğiniz tarihi bize iletin. Uygunluğu ve yazının pastaya nasıl yerleşeceğini birlikte netleştirelim.",
    "/iletisim#mesaj",
    "Mesaj gönderin",
  ],
  [
    "Toplu sipariş için hangi bilgileri iletmeliyim?",
    "Ürün çeşitlerini, yaklaşık adedi, tarih ve saati belirtin. Tek tek paketleme gibi bir isteğiniz varsa mesajınıza ekleyin. Form göndermek siparişi kesinleştirmez.",
    "/iletisim#mesaj",
    "Talep iletin",
  ],
  [
    "Teslimat veya fırından teslim seçenekleri neler?",
    "Adrese teslim imkânı, ücret ve saat bilgisi için mahalle ve sipariş detaylarınızı fırınımıza iletin. Gelip alacaksanız ürünlerin hazır olacağı saati önceden teyit edin.",
    "/iletisim",
    "İletişim bilgileri",
  ],
  [
    "Sepetimdeki ürünleri nasıl değiştirebilirim?",
    "Üst menüdeki sepet simgesini açın. Artı ve eksi düğmeleriyle adedi değiştirebilir, çöp kutusu simgesiyle ürünü kaldırabilirsiniz.",
    "/sepet",
    "Sepete git",
  ],
  [
    "İptal ve iade koşullarını nereden öğrenebilirim?",
    "Ürünün niteliğine göre değişebilen koşulları ve sorun yaşadığınızda bize nasıl ulaşacağınızı ilgili sayfada bulabilirsiniz.",
    "/yasal/iptal-iade",
    "İptal ve iade koşulları",
  ],
] as const;

export const articles = [
  {
    slug: "eksi-mayali-ekmek",
    title: "Ekşi mayalı ekmek nasıl saklanır?",
    category: "Ekmek",
    image: "/images/products/ekmek/koy-ekmegi.webp",
    excerpt:
      "Ekşi mayalı ekmeğin kabuğunu ve iç dokusunu korumak için ilk kesimden dondurmaya kadar uygulayabileceğiniz pratik öneriler.",
    sections: [
      [
        "İlk dilimi ne zaman kesmeli?",
        "Fırından yeni çıkan bir somunun kabuğu çıtır olsa da içindeki buhar henüz dağılmamıştır. Sıcakken kesilen ekmeğin içi bıçağa yapışabilir. Ekmeği hava alabileceği bir ızgarada soğutun, ardından tırtıklı bir bıçakla kesmeye başlayın.",
      ],
      [
        "Aynı gün yiyeceğiniz ekmek",
        "Kahvaltıdan sonra kalan somunu kesik yüzü temiz bir ekmek tahtasına gelecek şekilde yerleştirin. Böylece iç kısmın havayla teması azalır. Kabuğun yumuşamaması için henüz ılıkken ekmeği kapalı bir poşete koymayın.",
      ],
      [
        "Dilimleyerek saklama",
        "Somunun bir kısmını daha sonra yiyecekseniz tamamen soğuduktan sonra dilimleyin. Dilimleri bir öğünde kullanacağınız miktarlara ayırın. Aralarına küçük parçalar hâlinde pişirme kâğıdı koyarsanız donmuş dilimleri ayırmak kolaylaşır. Dondurucuya uygun paketin havasını alın ve üzerine tarihi yazın.",
      ],
      [
        "Kahvaltıdan önce",
        "İhtiyacınız kadar dilimi çıkarıp ekmek kızartma makinesinin çözme ayarında ısıtın. Kalın dilimlerde dış yüzey hemen kızarırken orta kısım soğuk kalabilir. Bu durumda daha düşük ayarda biraz daha uzun süre ısıtın.",
      ],
    ],
  },
  {
    slug: "kahvalti-icin-simit-ve-borek",
    title: "Simit ve börekle kahvaltı sofrası nasıl kurulur?",
    category: "Kahvaltı",
    image: "/images/products/simit/susamli-simit.webp",
    excerpt:
      "Simit ve börek ağırlıklı bir kahvaltı hazırlarken çeşitleri dengelemek, porsiyonları planlamak ve servis sırasını belirlemek için öneriler.",
    sections: [
      [
        "Önce sofranın yıldızını seçin",
        "Simit ağırlıklı bir kahvaltıda gevrek susam kabuğuna beyaz peynir, domates ve salatalık eşlik edebilir. Ispanaklı su böreğini merkeze alıyorsanız yanına taze yeşillikler ve birkaç zeytin koyarak daha sade bir tabak hazırlayabilirsiniz.",
      ],
      [
        "Dört kişilik örnek sofra",
        "Başlangıç için iki simidi dörder parçaya bölün. Dört küçük dilim böreği ayrı bir tabağa yerleştirin. Herkesin iki çeşit hamur işinden de tadabileceği bu düzeni, misafirlerinizin iştahına ve sofradaki diğer kahvaltılıklara göre genişletin.",
      ],
      [
        "Çay demlenirken",
        "Önce peynirleri ve sebzeleri masaya alın. Böreği dilimleyip simitleri en son bölün. Sıcak börekle simidi aynı kapalı sepete koyarsanız börekten çıkan buhar simidin kabuğunu yumuşatabilir. İki ayrı servis tabağı bu yüzden işe yarar.",
      ],
    ],
  },
  {
    slug: "cay-saati-kurabiye-tabagi",
    title: "Çay saati için kurabiye tabağı hazırlama rehberi",
    category: "Çay saati",
    image: "/images/products/kurabiye/tahinli-kurabiye.webp",
    excerpt:
      "Tahinli kurabiyeden meyveli tarta, çayın yanında birbirini tamamlayan tatları seçmek ve sunmak için üç kolay fikir.",
    sections: [
      [
        "İki farklı doku seçin",
        "Ağızda dağılan tahinli kurabiyeyi daha çıtır bir kurabiyeyle yan yana deneyin. İki farklı doku, aynı tabakta çok sayıda çeşit kullanmadan da misafirlerinize seçenek sunar.",
      ],
      [
        "Meyveli bir eşlikçi ekleyin",
        "Tahinli kurabiyenin kavruk tadını dengelemek için küçük dilimler hâlinde kayısılı tart servis edebilirsiniz. Tartın meyveli yüzeyinin kuru kurabiyelere değmemesi için küçük bir servis tabağı kullanın.",
      ],
      [
        "Masaya bir kısmını çıkarın",
        "Önce her çeşitten birkaç parça dizin. Büyük parçaları arkaya, küçükleri öne yerleştirin. Çay tazelendikçe tabağı tamamlamak, özellikle kırılgan kurabiyelerin üst üste yığılıp dağılmasını önler.",
      ],
    ],
  },
] as const;
