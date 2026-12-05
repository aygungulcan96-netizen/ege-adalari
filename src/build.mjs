// Siteyi üretir: node src/build.mjs
import fs from 'fs';
import vm from 'vm';
import {pages,SITE} from './pages.mjs';
const d=new URL('.',import.meta.url).pathname, out=d+'../site/';
const data=fs.readFileSync(d+'data.js','utf8');
const S=vm.runInNewContext(data+'\n;({GR,D,R,HB,HE,MAJOR,TP,TRR,postcard,esc})');
const html=fs.readFileSync(d+'page.html','utf8')
  .replace('__DATA__',()=>data)
  .replace('__GEO__',()=>fs.readFileSync(d+'map.json','utf8'))
  .replace('__ADJ__',()=>fs.readFileSync(d+'adj.json','utf8'))
  .replaceAll('__SITE__',SITE)
  .replace('__ALLISL__',()=>Object.entries(S.GR).map(([g,n])=>`<b>${n}:</b> `+S.D.filter(a=>a[3]===g).map(a=>`<a href="/${a[0]}/">${S.esc(a[1])}</a>`).join(' ')).join('<br>'));
fs.writeFileSync(out+'index.html',html);
const adj=JSON.parse(fs.readFileSync(d+'adj.json','utf8'));
const n=pages(S,adj,out);
console.log('site üretildi: ana sayfa +',n,'sayfa');
