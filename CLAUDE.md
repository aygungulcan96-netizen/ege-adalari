# Ege'nin Adaları — çalışma kuralları

Site üç dilde yayınlanır: Türkçe (ana dil, `/`), İngilizce (`/en/`), Yunanca (`/el/`).

## Her içerik değişikliğinde
1. Türkçe içeriği `src/data.js` içinde değiştir (ada metinleri, feribot hatları, Türkiye limanları).
2. Aynı değişikliği çevirilere de işle:
   - Ada metinleri: `src/i18n/en.json` ve `src/i18n/el.json` (ada kimliğine göre).
   - Hat notları, sezonlar, liman/ada adları: `src/i18n/names.json` (`text`, `ports`, `islands`, `hubs`).
   - Arayüz metinleri: `src/i18n/ui.json` (tr, en, el anahtarları aynı olmalı).
3. `node src/build.mjs` çalıştır. "ÇEVİRİ UYARILARI" listesi boş olmalı.
   - Çevirileri güncelledikten sonra damgaları yenilemek için: `node src/build.mjs --stamp`, ardından tekrar `node src/build.mjs`.
4. `site/` klasörünü de commit et; GitHub Pages `site/` klasörünü yayınlar (`.github/workflows/pages.yml`, main'e her push'ta; build komutu yok). Adres: https://egeninadalari.com (Cloudflare'de alınan alan adı; DNS kayıtları Cloudflare'de, proxy kapalı/"DNS only")

Uyarı listesi boş değilken yayınlama: çevirisi eski kalan sayfalar İngilizce ve Yunanca sürümde eski bilgiyi gösterir.

## Notlar
- Öneriler bölümü (`/oneriler/`, en: `/en/ideas/`, el: `/el/protaseis/`) `src/i18n/ideas.json` dosyasından üretilir: rotaların durakları `trips` altında, metinler `lang.tr/en/el` altında. Bu dosyada çeviri uyarısı yok; bir dili değiştirirsen diğer ikisini de aynı anda güncelle. Kapıda vize bilgisi (ipuçları) her yıl Mart sonunda kontrol edilmeli.
- Feribot hattı sayfaları (`/feribot/<kalkış>-<varış>/`, en: `/en/ferries/`, el: `/el/ploia/`) `R`, `PR` ve `TRR` listelerinden otomatik üretilir; yeni hat eklemek için yalnızca veriye satır ekle.
- Türk feribot firmalarının resmî siteleri `src/data.js` içindeki `OPU` listesinde.
- Paylaşım görselleri `src/static/og/<ada>.jpg`; yeni ada eklenirse görseli de üret.
- Alan adı değişince `src/pages.mjs` içindeki `SITE` değerini güncelle. `SITE` bir alt klasör içerirse build kökten başlayan yolların başına bu öneki (`BASE`) kendisi ekler; şu an kökte yayında, önek yok.
- Netlify'dan çıkıldı (ücretsiz plan kredisi bitince yayın durmuştu).
- Türkçe ek çekimi (Santorini'de, Naksos'a) `loc`/`dat` fonksiyonlarıyla yapılır.
- Gerçek kişisel bilgiler kullanıcıdan gelmeden doldurulmaz. Veri sorumlusu Can'ın isteğiyle yalnızca baş harflerle "C. O. (Ege'nin Adaları)" yazılır; tam ad sitede görünmez. Can'ın kişisel e-postası sitede gösterilmez (form kullanılır). Sitenin kendi adresi merhaba@egeninadalari.com (Zoho Mail ücretsiz plan, AB veri merkezi; DNS'te MX/SPF/DKIM/DMARC kayıtlı) yalnızca "Basın ve iş birliği" sayfasında (`/is-birligi/`, en `/en/partners/`, el `/el/synergasies/`; içerik `src/pages.mjs` LEGAL.press) gösterilir (Can onayladı, 28 Aralık).
- Instagram paylaşımı (26 Aralık'tan itibaren): GitHub Actions iş akışı `.github/workflows/instagram.yml` + `tools/ig/publish.py` (Instagram API, Instagram ile giriş). Plan dosyalarındaki onay:true kayıtları 09:35/12:35/19:35 civarında paylaşır (GitHub zamanlaması gecikebildiği için gün içinde saatte iki kez yoklanır; 6 saatten geç kalan kayıt paylaşılmaz, bildirilir), yayını doğrular, durumu plan dosyasına yazar; hata olursa iş başarısız olur. Anahtar: GitHub gizlisi IG_TOKEN; yenilenen anahtar `instagram/.token.enc` içinde (IG_TOKEN ile şifreli), her pazartesi yenilenir. Elle deneme: workflow_dispatch cmd=check. Durdurmak için depo değişkeni IG_DISABLED=true. Windsor ücretsiz planı tek hesaplık (sozunasli_ orada), Metricool ücretsiz planı ayda 20 gönderi: ikisi de bu hesap için kullanılmaz.
- Instagram (@egeninadalari, hesap kimliği 17841450570933833): medya `src/static/ig/<hafta>/` altında (site üzerinden egeninadalari.com/ig/... olarak yayınlanır), paylaşım planı ve durum `instagram/plan-<hafta>.json`. Paylaşımı yalnızca GitHub iş akışı yapar; eski Metricool zamanlanmış görevi 28 Aralık'ta devre dışı bırakıldı (silinmedi). Meta uygulaması "Ege Paylaşım", işletme portföyü egeninadalari; IG_TOKEN 28 Aralık'ta Instagram ile girişle alındı (check doğrulandı). Yeni hafta için medyayı ekle, yeni plan dosyası yaz (Can onaylamadan onay:true yapma).
- Rehber yazıları (`/rehber/`, yalnızca Türkçe) `src/i18n/guides.json` dosyasından üretilir; metin içi bağlantılar `[[guide:id|metin]]`, `[[island:id|metin]]`, `[[route:kalkış-varış|metin]]`, `[[ideas|metin]]`, `[[ferries|metin]]`. `auto` blokları veriden üretilir (trRoutes, who, seasons, group). Kapıda vize rehberini her yıl Mart sonunda güncelle.
- Türk hatlarının bilet fiyatları `src/data.js` içindeki `TRP` (euro, yalnızca firmaların kendi sitelerinden). Fiyat tarihi `ui.json` → `priceDate` (3 dil).
- İletişim formu Web3Forms (`FORM_KEY`, `src/pages.mjs`); alıcı adres sitede görünmez.
- Ortaklık bağlantıları `AFF` (`src/pages.mjs`); boşken gösterilmez. Etkinleşince gizlilik sayfasını gözden geçir.
- Ziyaret istatistiği: Cloudflare Web Analytics (çerezsiz), kod `page.html` ve `pages.mjs` başlığında.
- IndexNow: her push'ta değişen sayfalar Bing ve Yandex'e bildirilir (workflow); anahtar dosyası `src/static/400956dbc91115238b97b504d4a2d39a.txt`. Elle tetiklenen (workflow_dispatch) çalıştırma tüm site haritasını gönderir.
- Birden fazla limanı olan adalar (Sisam, Girit, İkarya, Leros, Amorgos vb.) `src/data.js` içindeki `PORTS` tablosunda (tr/en/el adlarıyla). Hattın hangi limanlara uğradığı gtp.gr kimliğinden, `RP` tablosundan ve TRR satırının 7. alanından çıkarılır; hat sayfasında "Limanlar", ada sayfasında "Adanın limanları" ve planlayıcıda liman adları/liman değişikliği uyarısı bunlardan üretilir.
- Haritadaki feribot çizgileri adanın ortasına değil limanına gider: ana liman `PXY`, çok limanlı adaların limanları `PPXY` (`src/data.js`). Koordinatlar `tools/ports.mjs (d3-geo gerekir)` ile aynı izdüşümden üretilir; yeni ada eklenirse limanını da ekle.
- Ada fotoğrafları: `src/i18n/photos.json` (Wikimedia Commons; dosya adı, fotoğrafçı, lisans, genişlik, 3 dilde açıklama). Ada sayfasında başlığın altında şerit olarak çıkar (`photoStrip`, `PHOTOS_LIVE` in `src/pages.mjs`); görseller upload.wikimedia.org'dan yüklenir (gizlilik sayfasında yazıyor). Yalnızca ticari kullanıma izin veren lisanslar; haçlı kilise kareleri seçilmez.
- Reels sesi: `tools/reels-ses.py` (sentezlenmiş dalga + sakin melodi). Her Reels'e farklı tohum (seed) ve farklı melodi ver; aynı sesi tekrar kullanma. Eski tek ses (alçak frekanslı uğultu) motor gibi duyuluyordu, kullanılmaz.
- Görsel kuralı (site ve Instagram, Can'ın isteği): başlık neyi vaat ediyorsa gerçek fotoğraf onu göstermeli (ör. "gün batımı" → gerçek gün batımı fotoğrafı). Yalnızca lisansı doğrulanmış fotoğraf: kamu malı/CC0, CC BY, CC BY-SA (fotoğrafçı + lisans her görselde yazılır; BY-SA'dan türetilen görsel de BY-SA). NC (ticari olmayan) ve ND (değiştirilemez) lisanslar, Google/Pinterest/başka hesap görselleri kullanılmaz. Yakından tanınabilir kişi içeren kareler reklamda kullanılmaz. Gerçek yer için "gerçekçi" yapay zekâ fotoğrafı üretilmez.
- Instagram mesaj yönü (Can'ın isteği): tanıtımlar farkımızı öne çıkarsın: Türkiye limanından adaya, aktarmalı rotayı (hangi limandan, kaç ayak, süre) tek ekranda göstermek. Linkli hikâyeler planlayıcıya derin link verir: https://egeninadalari.com/#r=<kalkış>,<varış> (ör. #r=kusadasi,mikonos). "Tek site/ilk site" gibi doğrulanamayan üstünlük iddiaları yazılmaz; somut rota gösterilir.
- Fotoğraf seçimi (Can'ın isteği, 24 Aralık): canlı, sıcak, içini ısıtan kareler seç — mavi deniz, renkli evler, gün batımı/altın saat; dikey kırpmada gri taş duvar ya da boş gök kalan kareleri kullanma. Görsellere hafif renk düzeltmesi uygulanır (`tools/renk.py`: canlılık + hafif sıcaklık, beyazlar korunur); karartma katmanı hafif tutulur (üstte/altta, ortası açık).
- Linkli hikâyeler (Can'ın elle paylaştığı) iptal edildi (9 Aralık). Paylaşım tamamen otomatik: görsellerde adres yazı olarak (egeninadalari.com) kalır. Sesli anlatım (TTS) şimdilik yok; Reels'lerde sentez dalga + melodi sesi.
- Arama odaklı Türkçe metinler (`src/i18n/seo-tr.json`): seçili adaların başlık/açıklama/SSS'i ve Türkiye hatlarına eklenen saat–fiyat bölümleri. Çevirisi yok. Fiyat ve saatleri firmaların kendi sitelerinden kontrol et, `upd` tarihini ve ilgili başlıktaki yılı güncelle. Dedeağaç–Atina rehberindeki aktarma günleri gtp.gr kış tarifesine göre (27 Şubat 2027'ye kadar yayımlı); mart başında yenile.
