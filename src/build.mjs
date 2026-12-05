// Kaynak sayfayı ve veri dosyalarını birleştirip site/index.html üretir: node src/build.mjs
import fs from 'fs';
const d=new URL('.',import.meta.url).pathname;
const html=fs.readFileSync(d+'page.html','utf8')
  .replace('__GEO__',()=>fs.readFileSync(d+'map.json','utf8'))
  .replace('__ADJ__',()=>fs.readFileSync(d+'adj.json','utf8'));
fs.writeFileSync(d+'../site/index.html',html);
console.log('site/index.html yazıldı',html.length,'bayt');
