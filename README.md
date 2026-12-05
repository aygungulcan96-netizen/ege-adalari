# Ege'nin Adaları

Kiklad ve Onikiada'nın bütün adaları ile en çok gidilen diğer Yunan adalarını tek haritada gösteren gezi rehberi.

Yayın: https://ege-adalari.netlify.app

## Yapı
- `src/data.js` — ada içerikleri, feribot hatları, Türkiye limanları ve kartpostal çizimi (tek kaynak)
- `src/page.html` — haritalı ana sayfanın şablonu
- `src/pages.mjs` — ada sayfaları, /adalar/, hakkında, iletişim, gizlilik, sitemap, robots, 404
- `src/map.json`, `src/adj.json` — kıyı çizgileri ve adalar arası doğrudan bağlantılar
- `site/` — üretilen site (Netlify bu klasörü yayınlar)

Siteyi üretmek için: `node src/build.mjs`
Alan adı değişince `src/pages.mjs` içindeki `SITE` değerini güncelleyin.
