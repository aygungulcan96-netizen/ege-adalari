// Siteyi üç dilde üretir: node src/build.mjs
// Çeviri damgalarını güncellemek için (çeviriler Türkçeye göre yenilendikten sonra): node src/build.mjs --stamp
import fs from 'fs';
import vm from 'vm';
import { pages, SITE, BASE, LANGS, esc, hash, langSwitch, hreflang, writeSitemap, ogImg, basemap, ideasTeaser } from './pages.mjs';

const d = new URL('.', import.meta.url).pathname, out = d + '../site/';
const rd = f => fs.readFileSync(d + f, 'utf8');
const data = rd('data.js') + '\n' + rd('art.js'), tpl = rd('page.html'), geo = rd('map.json'), adjRaw = rd('adj.json');
const UI = JSON.parse(rd('i18n/ui.json')), NAMES = JSON.parse(rd('i18n/names.json')), IDEAS = JSON.parse(rd('i18n/ideas.json')), GUIDES = JSON.parse(rd('i18n/guides.json')), SEO = JSON.parse(rd('i18n/seo-tr.json')), PHOTOS = JSON.parse(rd('i18n/photos.json'));
const CONTENT = { en: JSON.parse(rd('i18n/en.json')), el: JSON.parse(rd('i18n/el.json')) };
const adj = JSON.parse(adjRaw), GEO = JSON.parse(geo);
const js = o => JSON.stringify(o).replace(/</g, '\\u003c');
const stamp = process.argv.includes('--stamp');

// --- Çeviri güncelliği denetimi ---
const TRS = vm.runInNewContext(data + '\n;({GR,D,R,HB,HE,TP,TRR,PR})');
const trHash = a => hash(JSON.stringify(a.slice(7, 14)));
const warn = [];
for (const L of ['en', 'el']) {
  const C = CONTENT[L], N = NAMES[L];
  for (const a of TRS.D) {
    const t = C[a[0]];
    if (!t) warn.push(`${L}: ${a[0]} çevirisi yok (Türkçe gösterilecek)`);
    else if (stamp) t.h = trHash(a);
    else if (t.h !== trHash(a)) warn.push(`${L}: ${a[0]} Türkçesi değişmiş, çeviriyi güncelleyin`);
    if (!N.islands[a[0]]) warn.push(`${L}: ${a[0]} ada adı yok`);
  }
  const texts = [...TRS.R.map(r => r[4]), ...TRS.TRR.map(t => t[4]), ...TRS.HE.map(e => e[3]), ...TRS.PR.map(r => r[4])].filter(Boolean);
  for (const s of new Set(texts)) if (!N.text[s]) warn.push(`${L}: hat notu çevrilmemiş: "${s}"`);
  for (const k of Object.keys(UI.tr)) if (!(k in UI[L])) warn.push(`${L}: arayüz metni eksik: ${k}`);
  if (stamp) fs.writeFileSync(d + `i18n/${L}.json`, JSON.stringify(C, null, 1) + '\n');
}

// --- Üretim ---
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.cpSync(d + 'static', out, { recursive: true });
let total = 0;
function homeLd(L, T, LP) {
  const url = `${SITE}${LP.prefix}/`;
  const org = { '@type': 'Organization', '@id': `${SITE}/#org`, name: "Ege'nin Adaları", alternateName: ['Aegean Islands', 'Νησιά του Αιγαίου'], url: `${SITE}/`, logo: `${SITE}/apple-touch-icon.png`, sameAs: ['https://www.instagram.com/egeninadalari/'] };
  const site = { '@type': 'WebSite', '@id': `${url}#site`, name: T.siteTitle, url, inLanguage: T.htmlLang, publisher: { '@id': `${SITE}/#org` } };
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': [org, site] }).replace(/</g, '\\u003c')}</script>`;
}
for (const L of LANGS) {
  const T = { ...UI[L] }, N = L === 'tr' ? null : NAMES[L], C = L === 'tr' ? null : CONTENT[L];
  const LP = NAMES.paths[L];
  const S = vm.runInNewContext(data + `\n;applyLang(${js(N)},${js(C)});({GR,D,R,HB,HE,MAJOR,TP,TRR,TRP,PR,postcard,esc,opsLinks,portsOf,portName,islPorts,portXY})`);
  T.intro = T.intro.replace('{routes}', S.TRR.length + S.PR.length + S.R.length);
  const GRF = L === 'tr' ? Object.fromEntries(Object.entries(S.GR).map(([k, v]) => [k, v + ' adaları'])) : N.groups;
  const ctx = { L, T, LP, GRF, NAMES, UI, geo: GEO, ideas: IDEAS, guides: GUIDES, photos: PHOTOS, seo: SEO };
  let html = tpl
    .replace('__DATA__', () => data)
    .replace('__T__', () => js(T)).replace('__LP__', () => js(LP)).replace('__GRF__', () => js(GRF))
    .replace('__NAMES__', () => js(N)).replace('__CONTENT__', () => js(C))
    .replace('__GEO__', () => geo).replace('__ADJ__', () => adjRaw)
    .replace('__HREFLANG__', () => hreflang(ctx, 'home') + ogImg('/assets/hero-santorini-1600.jpg', [1600, 1067], T.heroAlt) + homeLd(L, T, LP))
    .replace('__IDEAS__', () => '')
    .replace('__ENISL__', () => js(NAMES.en.islands))
    .replaceAll('__GUIDESLINK__', () => T.navGuides ? `<a href="/${LP.guides}/">${esc(T.navGuides)}</a>` : '')
    .replaceAll('__GUIDESFOOT__', () => T.navGuides ? ` · <a href="/${LP.guides}/">${esc(T.navGuides)}</a>` : '')
    .replace('__CARDS__', () => Object.entries(S.GR).map(([k]) => { const g = S.D.filter(a => a[3] === k); return `<div class="grp" data-g="${k}"><h3>${esc(GRF[k])} <small>${g.length}</small></h3>${g.map(a => { const i = { id: a[0], ad: a[1], gr: a[2], g: a[3], sig: a[4], c: a[6], sum: a[7] }; return `<article class="card">${S.postcard(i, true)}<a class="cl" href="${LP.prefix}/${i.id}/"><b>${esc(i.ad)}</b><small>${esc(i.gr)}</small><p>${esc(i.sum)}</p></a><button class="row" data-id="${i.id}" type="button">${esc(T.showOnMap)}</button></article>`; }).join('')}</div>`; }).join(''))
    .replace('__LANGSW__', () => langSwitch(ctx, 'home'))
    .replace('__ALLISL__', () => Object.entries(GRF).map(([g, n]) => `<b>${esc(n)}:</b> ` + S.D.filter(a => a[3] === g).map(a => `<a href="${LP.prefix}/${a[0]}/">${esc(a[1])}</a>`).join(' ')).join('<br>'))
    .replaceAll('__SITE__', SITE);
  const vars = { ...T, P: LP.prefix, pFerries: LP.ferries, pIdeas: LP.ideas, pIslands: LP.islands, pAbout: LP.about, pContact: LP.contact, pPrivacy: LP.privacy, pTerms: LP.terms };
  html = html.replace(/\{\{(\w+)\}\}/g, (m, k) => {
    if (!(k in vars)) throw new Error('Eksik anahtar: ' + k);
    return k === 'dataNote' ? esc(vars[k]).replace('\n', '<br>').replace('{link}', '<a href="https://www.greekferries.gr/" target="_blank" rel="noopener">greekferries.gr</a>') : esc(vars[k]);
  });
  const dir = out + (LP.prefix ? LP.prefix.slice(1) + '/' : '');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + 'index.html', html);
  total += 1 + pages(S, adj, dir, ctx);
}
writeSitemap(out);
fs.writeFileSync(out + 'assets/basemap.svg', basemap(GEO));
fs.writeFileSync(out + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
// Alt klasörde yayın (GitHub Pages proje sitesi): kökten başlayan yolların başına BASE ekle
if (BASE) {
  const fix = t => t.replace(/((?:href|src|action|poster)=")\/(?!\/)/g, `$1${BASE}/`)
    .replace(/(srcset="[^"]*)/g, m => m.replace(/(^srcset="|,\s*)\/(?!\/)/g, `$1${BASE}/`))
    .replace(/url\(\/(?!\/)/g, `url(${BASE}/`)
    .replace(/"prefix":"/g, `"prefix":"${BASE}`);
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const q = d + f.name; if (f.isDirectory()) walk(q + '/'); else if (/\.(html|css|js|svg)$/.test(f.name)) fs.writeFileSync(q, fix(fs.readFileSync(q, 'utf8'))); } };
  walk(out);
}
console.log(`site üretildi: ${total} sayfa (${LANGS.join(', ')})`);
if (warn.length) { console.log(`\nÇEVİRİ UYARILARI (${warn.length}):\n` + warn.map(w => ' - ' + w).join('\n')); process.exitCode = stamp ? 0 : 0; }
else console.log('Çeviriler güncel.');
