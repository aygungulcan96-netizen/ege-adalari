# Ege'nin Adaları

Kiklad ve Onikiada'nın bütün adaları ile en çok gidilen diğer Yunan adalarını tek haritada gösteren gezi rehberi.

- `site/index.html` — yayındaki sayfa (Netlify bu klasörü yayınlar)
- `src/page.html` — sayfanın kaynağı (ada içerikleri, feribot hatları, harita kodu)
- `src/map.json` — Natural Earth kıyı çizgileri ve ada konumları
- `src/adj.json` — gtp.gr tarifelerinden adalar arası doğrudan feribot bağlantıları
- `src/build.mjs` — `node src/build.mjs` ile `site/index.html`'i yeniden üretir

Yayın: https://ege-adalari.netlify.app
