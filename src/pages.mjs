// Ada sayfaları, adalar dizini, yasal sayfalar ve site haritası — üç dil.
import fs from 'fs';

export const SITE = 'https://ege-adalari.netlify.app'; // alan adı alınınca burası değişecek
export const LANGS = ['tr', 'en', 'el'];
const LABEL = { tr: 'TR', en: 'EN', el: 'ΕΛ' };
const UPDATED = { tr: '5 Aralık 2026', en: '5 December 2026', el: '5 Δεκεμβρίου 2026' };
const PATHS = JSON.parse(fs.readFileSync(new URL('./i18n/names.json', import.meta.url), 'utf8')).paths;
const SITEMAP = [];

export const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]);
export const hash = s => { let h = 5381; for (const c of s) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };

// Türkçe ekler: ünlü uyumu ve ünsüz benzeşmesi
const lastV = s => { const m = s.toLocaleLowerCase('tr').match(/[aıoueiöü](?=[^aıoueiöü]*$)/); return m ? m[0] : 'a'; };
const front = s => 'eiöü'.includes(lastV(s));
const endsV = s => /[aıoueiöü]$/.test(s.toLocaleLowerCase('tr'));
const hard = s => /[fstkçşhp]$/.test(s.toLocaleLowerCase('tr'));
export const loc = s => s + "'" + (hard(s) ? 't' : 'd') + (front(s) ? 'e' : 'a');
export const dat = s => s + "'" + (endsV(s) ? 'y' : '') + (front(s) ? 'e' : 'a');

// Bir sayfanın her dildeki adresi
export function urlFor(L, key) {
  const p = PATHS[L];
  if (key === 'home') return `${p.prefix}/`;
  if (key.startsWith('island:')) return `${p.prefix}/${key.slice(7)}/`;
  return `${p.prefix}/${p[key]}/`;
}
export const hreflang = (ctx, key) => LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${urlFor(l, key)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE}${urlFor('tr', key)}">`;
export const langSwitch = (ctx, key, cls) => `<span class="langs ${cls || ''}" aria-label="${esc(ctx.T.langMenu)}">${LANGS.map(l => l === ctx.L ? `<b aria-current="true">${LABEL[l]}</b>` : `<a href="${urlFor(l, key)}" hreflang="${l}" lang="${l}">${LABEL[l]}</a>`).join('')}</span>`;

export function pages(S, adj, out, ctx) {
  const { GR, D, R, HB, HE, MAJOR, TP, TRR, PR, postcard } = S;
  const { L, T, LP, GRF } = ctx;
  const P = LP.prefix;
  const isl = D.map(a => ({ id: a[0], ad: a[1], gr: a[2], g: a[3], sig: a[4], c: a[6], sum: a[7], yap: a[8], ye: a[9], lez: a[10], plaj: a[11], zaman: a[12], ul: a[13] }));
  const byId = Object.fromEntries(isl.map(i => [i.id, i]));
  const XR = adj.filter(([a, b]) => byId[a] && byId[b] && !R.some(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a)));
  const direct = id => R.filter(r => r[0] === id || r[1] === id).map(r => [r[0] === id ? r[1] : r[0], r]);
  const extra = id => XR.filter(r => r[0] === id || r[1] === id).map(r => [r[0] === id ? r[1] : r[0], r[2]]);
  const hubs = id => {
    const seen = new Set(), o = [];
    for (const r of PR) if (r[0] === id && !seen.has(r[1])) { seen.add(r[1]); o.push(`${HB[r[1]][0]}: ${r[2]} · ${r[3]} · ${r[4]}`); }
    for (const e of HE) if (e[0] === id && e[2] === 'feribot' && !seen.has(e[1])) { seen.add(e[1]); o.push(e[3]); }
    for (const [a, b] of adj) { const h = HB[a] ? a : HB[b] ? b : null, i = h === a ? b : a; if (h && i === id && !seen.has(h)) { seen.add(h); o.push(T.hubDirect.replace('{h}', HB[h][0])); } }
    return o;
  };
  const trOf = id => TRR.filter(t => t[1] === id);
  const write = (p, html) => { fs.mkdirSync(out + p, { recursive: true }); fs.writeFileSync(out + p + 'index.html', html); };
  let n = 0;
  if (L === 'tr') { SITEMAP.length = 0; SITEMAP.push(['home', '1.0']); fs.mkdirSync(out + 'assets', { recursive: true }); fs.writeFileSync(out + 'assets/site.css', CSS); }

  for (const i of isl) {
    const same = isl.filter(x => x.g === i.g && x.id !== i.id);
    const tr = trOf(i.id), dr = direct(i.id), ex = extra(i.id), hb = hubs(i.id);
    const title = T.pageTitle.replace('{n}', i.ad);
    const desc = i.sum.length > 155 ? i.sum.slice(0, 152).replace(/\s\S*$/, '') + '…' : i.sum;
    const ld = { '@context': 'https://schema.org', '@type': 'TouristDestination', name: i.ad, alternateName: i.gr.split(' · ').filter(Boolean), description: i.sum, url: `${SITE}${P}/${i.id}/`, inLanguage: L };
    const h2do = L === 'tr' ? T.whatToDoIn.replace('{loc}', loc(i.ad)) : T.whatToDoIn.replace('{n}', i.ad);
    const h2tr = L === 'tr' ? T.fromTurkeyTo.replace('{dat}', dat(i.ad)) : T.fromTurkeyTo.replace('{n}', i.ad);
    const body = `
<nav class="crumb band" aria-label="${esc(T.crumb)}"><a href="${P}/">${esc(T.home)}</a> › <a href="${P}/${LP.islands}/#${i.g}">${esc(GRF[i.g])}</a> › <span>${esc(i.ad)}</span></nav>
<section class="hero band"><div class="wrap hero-in">
  <div class="hero-t">
    <p class="kick">${esc(GRF[i.g])}</p>
    <h1>${esc(i.ad)}</h1>
    ${i.gr ? `<p class="alt">${esc(i.gr)}</p>` : ''}
    <p class="lead">${esc(i.sum)}</p>
    <div class="facts"><div><b>${esc(T.bestTime)}</b>${esc(i.zaman)}</div><div><b>${esc(T.howToGet)}</b>${esc(i.ul)}</div></div>
    <p><a class="btn" href="${P}/#${i.id}">${esc(T.mapCta)}</a></p>
  </div>
  <div class="hero-p">${postcard(i)}</div>
</div></section>
<div class="band"><div class="wrap cols">
<article class="main">
  <section><h2>${esc(h2do)}</h2><ul class="cards">${i.yap.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul></section>
  <section><h2>${esc(T.whereEat)}</h2><ul class="cards">${i.ye.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul><p class="tiny">${esc(T.venuesNote)}</p></section>
  <section><h2>${esc(T.mustTry)}</h2><p class="chips">${i.lez.map(x => `<span>${esc(x)}</span>`).join('')}</p></section>
  <section><h2>${esc(T.beaches)}</h2><p class="chips">${i.plaj.map(x => `<span>${esc(x)}</span>`).join('')}</p></section>
  ${tr.length ? `<section><h2>${esc(h2tr)}</h2><ul class="cards tr">${tr.map(t => `<li><b>${esc(TP[t[0]][0])} → ${esc(i.ad)}</b>${[t[2], t[3], t[4]].filter(Boolean).map(esc).join(' · ')}<br><a href="${t[5]}" rel="noopener" target="_blank">${esc(T.sailInfo)}</a></li>`).join('')}</ul><p class="tiny">${esc(T.visaNote)}</p></section>` : ''}
  <section><h2>${esc(T.ferriesOther)}</h2>
    ${dr.length ? `<ul class="cards">${dr.map(([o, r]) => `<li><b>${esc(i.ad)} → <a href="${P}/${o}/">${esc(byId[o].ad)}</a></b>${esc(r[2])} · ${esc(r[3])} · ${esc(r[4])}<br><a href="https://www.gtp.gr/ferries/${r[5]}" rel="noopener" target="_blank">${esc(T.seeTimetable)}</a></li>`).join('')}</ul>` : ''}
    ${ex.length ? `<p><b>${esc(T.alsoIslands)}</b> ${ex.map(([o]) => `<a href="${P}/${o}/">${esc(byId[o].ad)}</a>`).join(', ')}.</p>` : ''}
    ${hb.length ? `<p><b>${esc(T.fromMainland)}</b> ${hb.map(esc).join('; ')}.</p>` : ''}
    <p class="tiny">${esc(T.directExplain)}</p>
  </section>
</article>
<aside class="side">
  <h2>${esc(T.othersIn.replace('{g}', GRF[i.g]))}</h2>
  <ul class="isle-list">${same.map(x => `<li><a href="${P}/${x.id}/">${esc(x.ad)}</a></li>`).join('')}</ul>
  <p><a href="${P}/${LP.islands}/">${esc(T.allIslandsArrow)}</a></p>
</aside>
</div></div>`;
    write(`${i.id}/`, shell(ctx, { title, desc, key: 'island:' + i.id, body, ld }));
    if (L === 'tr') SITEMAP.push(['island:' + i.id, MAJOR.has(i.id) ? '0.9' : '0.8']);
    n++;
  }

  const dirBody = `
<section class="hero band"><div class="wrap"><h1>${esc(T.dirH1)}</h1><p class="lead">${esc(T.dirIntro)}</p></div></section>
<div class="band"><div class="wrap">${Object.keys(GR).map(g => { const l = isl.filter(i => i.g === g); return `<section id="${g}"><h2>${esc(GRF[g])} <small>${l.length}</small></h2><ul class="dir">${l.map(i => `<li><a href="${P}/${i.id}/"><b>${esc(i.ad)}</b><span>${esc(i.sum)}</span></a></li>`).join('')}</ul></section>`; }).join('')}</div></div>`;
  write(`${LP.islands}/`, shell(ctx, { title: T.dirTitle, desc: T.dirDesc, key: 'islands', body: dirBody }));
  n++;

  const text = (h, inner) => `<section class="hero band"><div class="wrap"><h1>${h}</h1></div></section><div class="band"><div class="wrap prose">${inner}</div></div>`;
  const G = LEGAL[L](UPDATED[L], P, LP);
  for (const k of ['about', 'contact', 'privacy']) { write(`${LP[k]}/`, shell(ctx, { title: G[k].title, desc: G[k].desc, key: k, body: text(esc(G[k].title), G[k].html) })); n++; }
  if (L === 'tr') SITEMAP.push(['islands', '0.9'], ['about', '0.3'], ['contact', '0.3'], ['privacy', '0.2']);

  fs.writeFileSync(out + '404.html', shell(ctx, { title: T.nfTitle, desc: '', key: '404', noindex: true, body: text(esc(T.nfTitle), `<p>${esc(T.nfText).replace('{map}', `<a href="${P}/">${esc(T.nfMap)}</a>`).replace('{all}', `<a href="${P}/${LP.islands}/">${esc(T.nfAll)}</a>`)}</p>`) }));
  return n;
}

export function writeSitemap(root) {
  const rows = [];
  for (const [key, pr] of SITEMAP) for (const l of LANGS)
    rows.push(`<url><loc>${SITE}${urlFor(l, key)}</loc>${LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}${urlFor(x, key)}"/>`).join('')}<lastmod>2026-12-05</lastmod><priority>${pr}</priority></url>`);
  fs.writeFileSync(root + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('\n')}\n</urlset>\n`);
}

function shell(ctx, { title, desc, key, body, ld, noindex }) {
  const { L, T, LP } = ctx, P = LP.prefix;
  const nav = `<header class="nav"><div class="wrap nav-in"><a class="logo" href="${P}/">${esc(T.site)}</a><nav aria-label="${esc(T.mainMenu)}"><a href="${P}/">${esc(T.navMap)}</a><a href="${P}/${LP.islands}/">${esc(T.navIslands)}</a><a href="${P}/#rota">${esc(T.navPlanner)}</a><a href="${P}/${LP.about}/">${esc(T.navAbout)}</a>${key !== '404' ? langSwitch(ctx, key) : ''}</nav></div></header>`;
  const foot = `<footer class="foot band"><div class="wrap foot-in"><div><b>${esc(T.site)}</b><br>${esc(T.footTag)}.</div><nav aria-label="${esc(T.footMenu)}"><a href="${P}/${LP.islands}/">${esc(T.navAll)}</a><a href="${P}/${LP.about}/">${esc(T.navAbout)}</a><a href="${P}/${LP.contact}/">${esc(T.navContact)}</a><a href="${P}/${LP.privacy}/">${esc(T.navPrivacy)}</a></nav><div class="tiny">${esc(T.mapCredit)}</div></div></footer>`;
  return `<!DOCTYPE html>
<html lang="${T.htmlLang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | ${esc(T.siteTitle)}</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${urlFor(L, key)}">${hreflang(ctx, key)}`}
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website">${noindex ? '' : `<meta property="og:url" content="${SITE}${urlFor(L, key)}">`}${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<meta property="og:locale" content="${T.locale}"><meta property="og:site_name" content="${esc(T.siteTitle)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head><body>
${nav}
<main>${body}</main>
${foot}
</body></html>
`;
}

// Yasal ve bilgi sayfaları (her dil için)
const LEGAL = {
  tr: (u, P, LP) => ({
    about: { title: 'Hakkında', desc: 'Ege\'nin Adaları nedir, bilgiler nereden geliyor ve nasıl güncelleniyor.', html: `
<p>Ege'nin Adaları, Türkiye'den Yunan adalarına gitmek isteyenler için hazırlanmış bağımsız bir gezi rehberidir. Kiklad ve Onikiada'nın bütün adaları ile en çok gidilen diğer adaları tek haritada toplar; her ada için ne yapılacağını, nerede yemek yeneceğini, hangi plajlara gidileceğini ve oraya nasıl ulaşılacağını anlatır. Site Türkçe, İngilizce ve Yunanca yayımlanır.</p>
<h2>Bilgiler nereden geliyor?</h2>
<p>Adalar arası feribot hatları Greek Travel Pages (gtp.gr) tarifelerinden, Türkiye limanlarından kalkan seferler ise feribot şirketlerinin ve bilet sitelerinin yayımladığı bilgilerden derlenir. Her hattın yanında kaynağına giden bağlantı vardır. Harita verisi Natural Earth'ten alınmıştır.</p>
<p>Tarifeler, mekânlar ve vize uygulamaları değişebilir. Yolculuktan önce bilgileri resmî kaynaklardan kontrol etmenizi öneririz. Hatalı ya da eskimiş bir bilgi görürseniz <a href="${P}/${LP.contact}/">bize yazın</a>.</p>
<h2>Bağımsızlık</h2>
<p>Bu sitede ücretli içerik ya da sponsorlu sıralama yoktur. İleride sitede reklam ya da ortaklık (affiliate) bağlantıları yer alırsa, bunlar açıkça belirtilecek ve önerilerimizi etkilemeyecektir.</p>
<p class="tiny">Son güncelleme: ${u}</p>` },
    contact: { title: 'İletişim', desc: 'Ege\'nin Adaları ile iletişim: hata bildirimi, öneri ve iş birlikleri.', html: `
<p>Bir hata, eskimiş bir feribot bilgisi ya da eklenmesini istediğiniz bir ada veya mekân mı var? Bize yazın.</p>
<p class="contact"><b>E-posta:</b> <span class="blank">[iletişim e-postası eklenecek]</span></p>
<p>İş birliği ve reklam teklifleri için de aynı adresi kullanabilirsiniz.</p>` },
    privacy: { title: 'Gizlilik ve çerez politikası', desc: 'Ege\'nin Adaları hangi verileri işler, hangi çerezleri kullanır ve haklarınız nelerdir.', html: `
<p class="tiny">Yürürlük tarihi: ${u}</p>
<p>Bu politika, Ege'nin Adaları sitesini ziyaret ettiğinizde hangi kişisel verilerin işlendiğini ve haklarınızı açıklar. 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve Avrupa Birliği Genel Veri Koruma Tüzüğü (GDPR) esas alınmıştır.</p>
<h2>Veri sorumlusu</h2>
<p>Site sahibi: <span class="blank">[ad soyad veya şirket unvanı eklenecek]</span><br>İletişim: <span class="blank">[iletişim e-postası eklenecek]</span></p>
<h2>Hangi veriler işleniyor?</h2>
<p>Sitede üyelik, form ya da yorum alanı yoktur; sizden ad, e-posta gibi bilgiler istemeyiz. Ancak her web sitesinde olduğu gibi şu teknik veriler işlenir:</p>
<ul>
<li><b>Barındırma kayıtları:</b> Site Netlify tarafından barındırılır. Netlify, güvenlik ve hizmetin çalışması için IP adresi, tarayıcı bilgisi ve ziyaret zamanı gibi sunucu kayıtlarını tutar.</li>
<li><b>Yazı tipleri:</b> Sayfalardaki yazı tipleri Google Fonts üzerinden yüklenir; bu sırada IP adresiniz Google'a iletilir.</li>
<li><b>Tarayıcıda saklanan ayarlar:</b> Site, çerez yerleştirmez. Harita ve rota planlayıcı tamamen tarayıcınızda çalışır.</li>
</ul>
<h2>Çerezler</h2>
<p>Şu anda sitede çerez kullanılmamaktadır. İleride reklam (örneğin Google AdSense) veya ortaklık bağlantıları eklenirse, bu hizmetler çerez kullanabilir. Bu durumda zorunlu olmayan çerezler için önceden onayınız istenecek ve bu politika güncellenecektir.</p>
<h2>Dış bağlantılar</h2>
<p>Sitede feribot şirketlerine, bilet sitelerine ve fotoğraf arşivlerine bağlantılar vardır. Bu sitelerin kendi gizlilik politikaları geçerlidir.</p>
<h2>Haklarınız</h2>
<p>KVKK'nın 11. maddesi ve GDPR kapsamında; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme ve işlemeye itiraz etme haklarına sahipsiniz. Talepleriniz için yukarıdaki iletişim adresine yazabilirsiniz.</p>
<h2>Değişiklikler</h2>
<p>Bu politika gerektiğinde güncellenir; güncel hâli her zaman bu sayfadadır.</p>` }
  }),
  en: (u, P, LP) => ({
    about: { title: 'About', desc: 'What Aegean Islands is, where the information comes from and how it is kept up to date.', html: `
<p>Aegean Islands is an independent travel guide to the Greek islands. It brings every island of the Cyclades and the Dodecanese, plus the most visited other islands, together on one map, and tells you what to do on each island, where to eat, which beaches to visit and how to get there. The site is published in Turkish, English and Greek, and pays special attention to crossings from the Turkish coast.</p>
<h2>Where does the information come from?</h2>
<p>Island-to-island ferry routes come from Greek Travel Pages (gtp.gr) timetables; sailings from Turkish ports come from information published by ferry operators and ticketing sites. Every route links to its source. Map data is from Natural Earth.</p>
<p>Timetables, venues and visa rules change. Please check official sources before you travel. If you spot something wrong or out of date, <a href="${P}/${LP.contact}/">let us know</a>.</p>
<h2>Independence</h2>
<p>There is no paid content or sponsored ranking on this site. If advertising or affiliate links are added in future, they will be clearly marked and will not influence our recommendations.</p>
<p class="tiny">Last updated: ${u}</p>` },
    contact: { title: 'Contact', desc: 'Contact Aegean Islands: corrections, suggestions and partnerships.', html: `
<p>Found a mistake, an out-of-date ferry detail, or an island or place you would like us to add? Write to us.</p>
<p class="contact"><b>Email:</b> <span class="blank">[contact email to be added]</span></p>
<p>Use the same address for partnership and advertising enquiries.</p>` },
    privacy: { title: 'Privacy and cookie policy', desc: 'What data Aegean Islands processes, which cookies it uses and your rights.', html: `
<p class="tiny">Effective date: ${u}</p>
<p>This policy explains what personal data is processed when you visit Aegean Islands, and your rights. It is based on the EU General Data Protection Regulation (GDPR) and Turkey's Personal Data Protection Law No. 6698 (KVKK).</p>
<h2>Data controller</h2>
<p>Site owner: <span class="blank">[name or company to be added]</span><br>Contact: <span class="blank">[contact email to be added]</span></p>
<h2>What data is processed?</h2>
<p>The site has no accounts, forms or comments; we do not ask for your name or email. As with any website, however, the following technical data is processed:</p>
<ul>
<li><b>Hosting logs:</b> The site is hosted by Netlify, which keeps server logs such as IP address, browser details and time of visit for security and to run the service.</li>
<li><b>Fonts:</b> Fonts are loaded from Google Fonts, which means your IP address is sent to Google.</li>
<li><b>Browser storage:</b> The site sets no cookies. The map and route planner run entirely in your browser.</li>
</ul>
<h2>Cookies</h2>
<p>The site currently uses no cookies. If advertising (for example Google AdSense) or affiliate links are added in future, those services may use cookies. In that case we will ask for your consent to non-essential cookies first and update this policy.</p>
<h2>External links</h2>
<p>The site links to ferry operators, ticketing sites and photo archives. Their own privacy policies apply.</p>
<h2>Your rights</h2>
<p>Under the GDPR and KVKK you have the right to know whether your data is processed, to request information, to ask for it to be corrected or erased, and to object to processing. Write to the contact address above.</p>
<h2>Changes</h2>
<p>This policy is updated when needed; the current version is always on this page.</p>` }
  }),
  el: (u, P, LP) => ({
    about: { title: 'Σχετικά', desc: 'Τι είναι τα Νησιά του Αιγαίου, από πού προέρχονται οι πληροφορίες και πώς ενημερώνονται.', html: `
<p>Τα Νησιά του Αιγαίου είναι ένας ανεξάρτητος ταξιδιωτικός οδηγός για τα ελληνικά νησιά. Συγκεντρώνει σε έναν χάρτη όλα τα νησιά των Κυκλάδων και των Δωδεκανήσων, μαζί με τα πιο δημοφιλή άλλα νησιά, και για το καθένα παρουσιάζει τι να κάνετε, πού να φάτε, ποιες παραλίες να επισκεφθείτε και πώς θα φτάσετε. Ο ιστότοπος δημοσιεύεται στα τουρκικά, τα αγγλικά και τα ελληνικά.</p>
<h2>Από πού προέρχονται οι πληροφορίες;</h2>
<p>Οι ακτοπλοϊκές γραμμές μεταξύ νησιών προέρχονται από τα προγράμματα του Greek Travel Pages (gtp.gr)· τα δρομολόγια από τα τουρκικά λιμάνια από στοιχεία που δημοσιεύουν οι ακτοπλοϊκές εταιρείες και οι ιστότοποι εισιτηρίων. Κάθε γραμμή παραπέμπει στην πηγή της. Τα δεδομένα του χάρτη προέρχονται από το Natural Earth.</p>
<p>Τα δρομολόγια, τα καταστήματα και οι κανόνες βίζας αλλάζουν. Ελέγξτε τις επίσημες πηγές πριν ταξιδέψετε. Αν δείτε κάτι λάθος ή παρωχημένο, <a href="${P}/${LP.contact}/">γράψτε μας</a>.</p>
<h2>Ανεξαρτησία</h2>
<p>Ο ιστότοπος δεν έχει πληρωμένο περιεχόμενο ούτε χορηγούμενες κατατάξεις. Αν στο μέλλον προστεθούν διαφημίσεις ή συνεργατικοί σύνδεσμοι (affiliate), θα επισημαίνονται με σαφήνεια και δεν θα επηρεάζουν τις προτάσεις μας.</p>
<p class="tiny">Τελευταία ενημέρωση: ${u}</p>` },
    contact: { title: 'Επικοινωνία', desc: 'Επικοινωνία με τα Νησιά του Αιγαίου: διορθώσεις, προτάσεις και συνεργασίες.', html: `
<p>Βρήκατε κάποιο λάθος, ένα παρωχημένο δρομολόγιο ή ένα νησί ή μέρος που θέλετε να προσθέσουμε; Γράψτε μας.</p>
<p class="contact"><b>Email:</b> <span class="blank">[θα προστεθεί email επικοινωνίας]</span></p>
<p>Για συνεργασίες και διαφήμιση χρησιμοποιήστε την ίδια διεύθυνση.</p>` },
    privacy: { title: 'Πολιτική απορρήτου και cookies', desc: 'Ποια δεδομένα επεξεργάζονται τα Νησιά του Αιγαίου, ποια cookies χρησιμοποιούνται και ποια είναι τα δικαιώματά σας.', html: `
<p class="tiny">Ημερομηνία ισχύος: ${u}</p>
<p>Η πολιτική αυτή εξηγεί ποια προσωπικά δεδομένα υποβάλλονται σε επεξεργασία όταν επισκέπτεστε τα Νησιά του Αιγαίου και ποια είναι τα δικαιώματά σας. Βασίζεται στον Γενικό Κανονισμό Προστασίας Δεδομένων της ΕΕ (ΓΚΠΔ/GDPR) και στον τουρκικό νόμο 6698 για την προστασία προσωπικών δεδομένων (KVKK).</p>
<h2>Υπεύθυνος επεξεργασίας</h2>
<p>Ιδιοκτήτης: <span class="blank">[θα προστεθεί όνομα ή επωνυμία]</span><br>Επικοινωνία: <span class="blank">[θα προστεθεί email επικοινωνίας]</span></p>
<h2>Ποια δεδομένα υποβάλλονται σε επεξεργασία;</h2>
<p>Ο ιστότοπος δεν έχει λογαριασμούς, φόρμες ή σχόλια· δεν ζητάμε όνομα ή email. Όπως σε κάθε ιστότοπο, ωστόσο, υποβάλλονται σε επεξεργασία τα εξής τεχνικά δεδομένα:</p>
<ul>
<li><b>Αρχεία φιλοξενίας:</b> Ο ιστότοπος φιλοξενείται από τη Netlify, η οποία τηρεί αρχεία καταγραφής διακομιστή, όπως διεύθυνση IP, στοιχεία προγράμματος περιήγησης και ώρα επίσκεψης, για λόγους ασφάλειας και λειτουργίας.</li>
<li><b>Γραμματοσειρές:</b> Οι γραμματοσειρές φορτώνονται από το Google Fonts, οπότε η διεύθυνση IP σας αποστέλλεται στη Google.</li>
<li><b>Αποθήκευση στο πρόγραμμα περιήγησης:</b> Ο ιστότοπος δεν τοποθετεί cookies. Ο χάρτης και ο σχεδιασμός διαδρομής λειτουργούν εξ ολοκλήρου στον υπολογιστή σας.</li>
</ul>
<h2>Cookies</h2>
<p>Προς το παρόν ο ιστότοπος δεν χρησιμοποιεί cookies. Αν στο μέλλον προστεθούν διαφημίσεις (π.χ. Google AdSense) ή συνεργατικοί σύνδεσμοι, οι υπηρεσίες αυτές ενδέχεται να χρησιμοποιούν cookies. Τότε θα ζητήσουμε πρώτα τη συγκατάθεσή σας για τα μη απαραίτητα cookies και θα ενημερώσουμε αυτή την πολιτική.</p>
<h2>Εξωτερικοί σύνδεσμοι</h2>
<p>Ο ιστότοπος παραπέμπει σε ακτοπλοϊκές εταιρείες, ιστότοπους εισιτηρίων και αρχεία φωτογραφιών. Ισχύουν οι δικές τους πολιτικές απορρήτου.</p>
<h2>Τα δικαιώματά σας</h2>
<p>Σύμφωνα με τον ΓΚΠΔ και τον KVKK έχετε δικαίωμα να μάθετε αν υποβάλλονται σε επεξεργασία δεδομένα σας, να ζητήσετε πληροφορίες, διόρθωση ή διαγραφή και να αντιταχθείτε στην επεξεργασία. Γράψτε στη διεύθυνση επικοινωνίας παραπάνω.</p>
<h2>Αλλαγές</h2>
<p>Η πολιτική ενημερώνεται όταν χρειάζεται· η τρέχουσα έκδοση βρίσκεται πάντα σε αυτή τη σελίδα.</p>` }
  })
};

const CSS = `:root{color-scheme:light dark;--bg:light-dark(#fff,#0a1a30);--ink:light-dark(#10233d,#eef3fa);--soft:light-dark(#5a6b82,#9fb1c8);--sea:light-dark(#1e62b5,#0e3566);--pink:#e0357f;--card:light-dark(#f3f7fc,#112640);--line:light-dark(#dbe4ef,#20395a);--link:light-dark(#1e62b5,#8fc0ff)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Manrope,system-ui,sans-serif;overflow-x:clip}
h1,h2{font-family:"DM Serif Display",Georgia,serif;font-weight:400;line-height:1.1;text-wrap:balance;margin:0 0 .4em}
:lang(el) h1,:lang(el) h2{font-family:Georgia,"Times New Roman",serif}
h1{font-size:clamp(38px,6vw,56px)}h2{font-size:clamp(24px,3vw,30px);margin-top:1.4em}
a{color:var(--link)}
:focus-visible{outline:3px solid var(--pink);outline-offset:2px}
.wrap{max-width:1180px;margin:auto}
.band{padding:clamp(18px,3vw,36px) max(4vw,16px)}
.nav{background:var(--sea);color:#fff;padding:0 max(4vw,16px)}
.nav-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 24px;min-height:60px}
.logo{font-family:"DM Serif Display",Georgia,serif;font-size:24px;color:#fff;text-decoration:none}
.nav nav{display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px}.nav nav a{color:#dbe8f8;text-decoration:none;font-weight:600;font-size:15px;padding:10px 0}.nav nav a:hover{color:#fff}
.langs{display:inline-flex;gap:2px;border:1px solid #ffffff55;border-radius:99px;padding:2px}
.langs a,.langs b{font-size:13px!important;padding:6px 10px!important;border-radius:99px;line-height:1}
.langs b{background:#fff;color:var(--sea)}
.crumb{font-size:14px;color:var(--soft);padding-bottom:0}.crumb a{color:var(--soft)}
.hero{padding-top:12px}
.hero-in{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:32px;align-items:center}
@media(max-width:820px){.hero-in{grid-template-columns:minmax(0,1fr)}.hero-p{order:-1}}
.hero-p svg{width:100%;height:auto;border-radius:18px;display:block;box-shadow:0 18px 40px -24px #0a2a5a}
.kick{color:var(--pink);font-weight:700;font-size:14px;margin:0 0 4px}
.alt{color:var(--soft);margin:0}
.lead{font-size:19px;max-width:62ch}
.facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:16px 0}
.facts div{background:var(--card);border-radius:12px;padding:10px 14px;font-size:15px}.facts b{display:block;font-size:13px;color:var(--soft)}
.btn{display:inline-flex;align-items:center;min-height:46px;padding:0 20px;border-radius:99px;background:var(--pink);color:#fff;text-decoration:none;font-weight:700}
.cols{display:grid;grid-template-columns:minmax(0,1fr) 280px;gap:40px}
@media(max-width:900px){.cols{grid-template-columns:minmax(0,1fr)}}
.main section:first-child h2{margin-top:0}
.cards{list-style:none;margin:0;padding:0;display:grid;gap:10px}
.cards li{background:var(--card);border-left:3px solid var(--pink);border-radius:0 12px 12px 0;padding:12px 14px;font-size:16px}
.cards li b{display:block;font-size:17px}
.cards.tr li{border-left-color:#17a34a}
.chips span{display:inline-block;background:var(--card);border:1px solid var(--line);border-radius:99px;padding:6px 14px;margin:0 6px 8px 0;font-size:15px}
.tiny{font-size:13px;color:var(--soft)}
.side{border-left:1px solid var(--line);padding-left:24px}.side h2{font-size:22px;margin-top:0}
@media(max-width:900px){.side{border:0;padding:0}}
.isle-list{list-style:none;padding:0;margin:0;columns:2;gap:16px}.isle-list li{padding:4px 0;break-inside:avoid}
.dir{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.dir a{display:block;height:100%;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;text-decoration:none;color:var(--ink)}
.dir a:hover{border-color:var(--pink)}.dir b{display:block;font-size:18px;margin-bottom:4px}.dir span{font-size:14px;color:var(--soft)}
section h2 small{font:600 14px Manrope,sans-serif;color:var(--soft)}
.prose{max-width:760px}
.blank{background:#fff3b0;color:#5a4a00;padding:1px 6px;border-radius:4px}
.foot{background:var(--sea);color:#dbe8f8;font-size:15px;margin-top:32px}
.foot-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.foot a{color:#fff;margin-right:16px;display:inline-block;padding:4px 0}.foot .tiny{color:#b9cde6}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;
