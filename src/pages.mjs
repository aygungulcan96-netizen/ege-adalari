// Ada sayfaları, adalar dizini, yasal sayfalar ve site haritası — üç dil.
import fs from 'fs';

// Yayın adresi. Alan adı alınınca SITE = 'https://alanadi.com' yap; BASE kendiliğinden '' olur.
export const SITE = 'https://egeninadalari.com';
export const BASE = new URL(SITE).pathname.replace(/\/$/, '');
// Web3Forms erişim anahtarı (alıcı e-posta adresi sitede görünmez; anahtar herkese açık olabilir)
// Ortaklık (affiliate) kimlikleri: boşken hiçbir bağlantı gösterilmez.
// gyg: GetYourGuide partner_id · airalo: Impact takip bağlantısı (tam URL) · booking: arama URL şablonu, {q} yerine adanın İngilizce adı gelir
export const AFF = { gyg: 'SRTS1JG', airalo: '', booking: '' };
// Ada fotoğrafları (Wikimedia Commons, src/i18n/photos.json). Onaylanınca true yapılır.
export const PHOTOS_LIVE = true;
import crypto from 'node:crypto';
export const wmUrl = (f, w, W) => { const n = f.replace(/ /g, '_'), h = crypto.createHash('md5').update(n).digest('hex'), e = encodeURIComponent(n); return W && W <= w ? `https://upload.wikimedia.org/wikipedia/commons/${h[0]}/${h.slice(0, 2)}/${e}` : `https://upload.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h.slice(0, 2)}/${e}/${w}px-${e}`; };
export function photoStrip(ctx, id) {
  const ps = (ctx.photos || {})[id]; if (!ps || !ps.length) return '';
  const T = ctx.T, L = ctx.L;
  return `<section class="pgal band" aria-label="${esc(T.photosH)}"><div class="wrap"><div class="pg-row">${ps.map((p, k) => `<figure><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.f.replace(/ /g, '_'))}" target="_blank" rel="noopener"><img src="${wmUrl(p.f, 500, p.w)}" srcset="${wmUrl(p.f, 500, p.w)} 500w, ${wmUrl(p.f, 960, p.w)} 960w" sizes="(max-width:600px) 85vw, 380px" alt="${esc(p.c[L] || p.c.tr)}" loading="${k < 2 ? 'eager' : 'lazy'}" decoding="async" referrerpolicy="no-referrer"></a><figcaption>${esc(p.c[L] || p.c.tr)}<small>${esc(T.photoBy)}: ${esc(p.a || T.photoUnknown)} · ${esc(p.l)} · Wikimedia Commons</small></figcaption></figure>`).join('')}</div></div></section>`;
}
export const FORM_KEY = '9f1849e7-aa28-491c-a8ae-b055ba00b5e7';

const FL = {
  tr: { name: 'Adınız soyadınız', email: 'E-posta adresiniz', topic: 'Konu', topics: ['Hata ya da eskimiş bilgi', 'Öneri (ada, mekân, rota)', 'İş birliği ya da reklam', 'Diğer'], msg: 'Mesajınız', consent: 'Mesajıma yanıt verilebilmesi için adımın ve e-posta adresimin işlenmesine izin veriyorum. <a href="{privacy}">Gizlilik politikası</a>', send: 'Gönder', sending: 'Gönderiliyor…', ok: 'Teşekkürler, mesajınız bize ulaştı. Gerekirse e-postayla dönüş yapacağız.', err: 'Mesaj gönderilemedi. Lütfen biraz sonra tekrar deneyin.', off: 'İletişim formu çok yakında burada olacak.' },
  en: { name: 'Your name', email: 'Your email', topic: 'Subject', topics: ['A mistake or out-of-date detail', 'A suggestion (island, place, route)', 'Partnership or advertising', 'Other'], msg: 'Your message', consent: 'I agree that my name and email may be processed so that you can reply to my message. <a href="{privacy}">Privacy policy</a>', send: 'Send', sending: 'Sending…', ok: 'Thank you, your message has reached us. We will reply by email if needed.', err: 'Your message could not be sent. Please try again in a moment.', off: 'A contact form will be here very soon.' },
  el: { name: 'Ονοματεπώνυμο', email: 'Το email σας', topic: 'Θέμα', topics: ['Λάθος ή παρωχημένη πληροφορία', 'Πρόταση (νησί, μέρος, διαδρομή)', 'Συνεργασία ή διαφήμιση', 'Άλλο'], msg: 'Το μήνυμά σας', consent: 'Συμφωνώ να υποβληθούν σε επεξεργασία το όνομα και το email μου ώστε να μπορείτε να απαντήσετε στο μήνυμά μου. <a href="{privacy}">Πολιτική απορρήτου</a>', send: 'Αποστολή', sending: 'Αποστολή…', ok: 'Ευχαριστούμε, το μήνυμά σας μάς έφτασε. Αν χρειαστεί, θα σας απαντήσουμε με email.', err: 'Το μήνυμα δεν στάλθηκε. Δοκιμάστε ξανά σε λίγο.', off: 'Η φόρμα επικοινωνίας θα είναι σύντομα εδώ.' },
};
export function contactForm(L, privacyHref) {
  const F = FL[L];
  if (!FORM_KEY) return `<p class="tiny">${F.off}</p>`;
  const opts = F.topics.map(t => `<option>${t}</option>`).join('');
  return `<form class="cform" id="cform" novalidate>
<input type="hidden" name="access_key" value="${FORM_KEY}"><input type="hidden" name="from_name" value="egeninadalari.com (${L})">
<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<label>${F.name}<input name="name" required maxlength="120" autocomplete="name"></label>
<label>${F.email}<input name="email" type="email" required maxlength="160" autocomplete="email"></label>
<label>${F.topic}<select name="subject">${opts}</select></label>
<label>${F.msg}<textarea name="message" required rows="6" maxlength="5000"></textarea></label>
<label class="ck"><input type="checkbox" name="consent" required> <span>${F.consent.replace('{privacy}', privacyHref)}</span></label>
<button type="submit">${F.send}</button><p class="cmsg" role="status" aria-live="polite"></p>
</form>
<script>(()=>{const f=document.getElementById('cform'),m=f.querySelector('.cmsg'),b=f.querySelector('button');f.addEventListener('submit',async e=>{e.preventDefault();if(!f.reportValidity())return;if(f.botcheck.checked)return;const d=Object.fromEntries(new FormData(f));delete d.consent;d.subject='[Ege\\'nin Adaları] '+d.subject;b.disabled=true;b.textContent=${JSON.stringify(F.sending)};m.className='cmsg';try{const r=await fetch('https://api.web3forms.com/submit',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)});const j=await r.json();if(!j.success)throw 0;f.reset();m.textContent=${JSON.stringify(F.ok)};m.classList.add('ok')}catch(_){m.textContent=${JSON.stringify(F.err)};m.classList.add('err')}b.disabled=false;b.textContent=${JSON.stringify(F.send)}})})()</script>`;
}
export const LANGS = ['tr', 'en', 'el'];
const LABEL = { tr: 'TR', en: 'EN', el: 'ΕΛ' };
const UPDATED = { tr: '5 Aralık 2026', en: '5 December 2026', el: '5 Δεκεμβρίου 2026' };
const READING = JSON.parse(fs.readFileSync(new URL('./i18n/reading.json', import.meta.url), 'utf8'));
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
export const durMin = s => { const t = String(s).split('–')[0]; const h = t.match(/(\d+)\s*(sa|h|ώ)/), m = t.match(/(\d+)\s*(dk|min|λ)/); return ((h ? +h[1] * 60 : 0) + (m ? +m[1] : 0)) || 999; };
export const abl = s => loc(s) + 'n';
export const short = s => String(s).replace(/\s*\(.*\)\s*$/, '');

// Bir sayfanın her dildeki adresi
export const trOnly = key => key === 'guides' || key.startsWith('guide:');
export function urlFor(L, key) {
  const p = PATHS[L];
  if (key === 'home') return `${p.prefix}/`;
  if (key.startsWith('island:')) return `${p.prefix}/${key.slice(7)}/`;
  if (key.startsWith('trip:')) return `${p.prefix}/${p.ideas}/${key.slice(5)}/`;
  if (key.startsWith('route:')) return `${p.prefix}/${p.ferries}/${key.slice(6)}/`;
  if (trOnly(key)) return L === 'tr' ? `/${PATHS.tr.guides}/${key.startsWith('guide:') ? key.slice(6) + '/' : ''}` : `${p.prefix}/`;
  return `${p.prefix}/${p[key]}/`;
}
export const hreflang = (ctx, key) => (trOnly(key) ? ['tr'] : LANGS).map(l => `<link rel="alternate" hreflang="${l}" href="${SITE}${urlFor(l, key)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${SITE}${urlFor('tr', key)}">`;
export const langSwitch = (ctx, key, cls) => `<span class="langs ${cls || ''}" aria-label="${esc(ctx.T.langMenu)}">${LANGS.map(l => l === ctx.L ? `<b aria-current="true">${LABEL[l]}</b>` : `<a href="${urlFor(l, key)}" hreflang="${l}" lang="${l}">${LABEL[l]}</a>`).join('')}</span>`;

export function pages(S, adj, out, ctx) {
  const { GR, D, R, HB, HE, MAJOR, TP, TRR, PR, postcard, opsLinks, portsOf, portName, islPorts, portXY } = S;
  const pn = x => portName(x, L);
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
  const { geo } = ctx;
  const nm = id => byId[id] ? byId[id].ad : TP[id] ? TP[id][0] : HB[id][0];
  const pt = id => byId[id] ? (portXY(id) || geo.pts[id]) : TP[id] ? TP[id][1] : HB[id][1];
  const rpt = (id, r) => byId[id] ? (portXY(id, portsOf(id, r.gs, r.a, r.b)) || geo.pts[id]) : pt(id);
  const ROUTES = routesOf(S);
  const rUrl = r => `${P}/${LP.ferries}/${r.slug}/`;
  const findR = (a, b) => ROUTES.find(r => (r.a === a && r.b === b) || (r.a === b && r.b === a));
  const ID = ctx.ideas, IL = ID.lang[L];
  const tUrl = t => `${P}/${LP.ideas}/${t.id}/`;
  const tripsWith = id => ID.trips.filter(t => t.stops.includes(id));
  const write = (p, html) => { fs.mkdirSync(out + p, { recursive: true }); fs.writeFileSync(out + p + 'index.html', html); };
  let n = 0;
  // Yalnızca Türkçe: arama odaklı başlık, SSS ve hat bölümleri (src/i18n/seo-tr.json)
  const SEO = L === 'tr' && ctx.seo ? ctx.seo : { islands: {}, routes: {} };
  const fmt = t => esc(t).replace(/\[\[([a-z]+)(?::([\w-]+))?\|([^\]]+)\]\]/g, (m, k, id, txt) => {
    const href = k === 'guide' ? `/${LP.guides}/${id}/` : k === 'island' ? `${P}/${id}/` : k === 'route' ? `${P}/${LP.ferries}/${id}/` : k === 'ideas' ? `${P}/${LP.ideas}/` : k === 'ferries' ? `${P}/${LP.ferries}/` : '#';
    return `<a href="${href}">${txt}</a>`;
  });
  const tbl = t => `<div class="tblw"><table class="gt"><thead><tr>${t.head.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((x, i) => `<td>${i ? fmt(x) : `<b>${fmt(x)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const faqSec = faqs => faqs.length ? `<section class="faq"><h2>${esc(T.faqH)}</h2>${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${fmt(a)}</p></details>`).join('')}</section>` : '';
  if (L === 'tr') { SITEMAP.length = 0; SITEMAP.push(['home', '1.0']); fs.mkdirSync(out + 'assets', { recursive: true }); fs.writeFileSync(out + 'assets/site.css', CSS); }

  const VISA = new Set(['semadirek', 'limni', 'midilli', 'sakiz', 'sisam', 'patmos', 'leros', 'kalimnos', 'kos', 'simi', 'rodos', 'meis']);
  const GGRP = { kik: 'kiklad-adalari', dod: 'onikiada-adalari', kege: 'kuzey-ege-adalari' };
  const gTitle = id => (ctx.guides || []).find(g => g.id === id)?.h1;
  const portsSec = i => {
    const ps = islPorts(i.id); if (!ps.length) return '';
    const rs = ROUTES.filter(r => r.a === i.id || r.b === i.id).map(r => [r, portsOf(i.id, r.gs, r.a, r.b)]);
    const oth = (r) => nm(r.a === i.id ? r.b : r.a);
    const rows = ps.map(p => [p, rs.filter(([, q]) => Array.isArray(q) && q.includes(p)).map(([r]) => r)]).filter(([, l]) => l.length);
    const multi = rs.filter(([, q]) => q === 'multi').map(([r]) => r);
    if (rows.length < 2 && !multi.length) return '';
    return `<section><h2>${esc(T.islandPortsH)}</h2><p class="tiny">${esc(T.islandPortsIntro)}</p><ul class="cards">${rows.map(([p, l]) => `<li><b>${esc(pn(p))}</b>${l.map(r => `<a href="${rUrl(r)}">${esc(oth(r))}</a>`).join(', ')}</li>`).join('')}${multi.length ? `<li><b>${esc(T.portOther)}</b>${multi.map(r => `<a href="${rUrl(r)}">${esc(oth(r))}</a>`).join(', ')}</li>` : ''}</ul></section>`;
  };
  const affBox = i => {
    const en = ((ctx.NAMES.en.islands || {})[i.id] || i.gr.split(' · ')[1] || i.ad).trim(), q = encodeURIComponent(en + ', Greece');
    const items = [
      AFF.gyg ? [`https://www.getyourguide.com/s/?q=${encodeURIComponent(en)}&partner_id=${AFF.gyg}&locale=${L === 'el' ? 'el-GR' : L === 'tr' ? 'tr-TR' : 'en-US'}`, T.affTours.replace('{n}', i.ad)] : null,
      AFF.booking ? [AFF.booking.replace('{q}', q), T.affHotel.replace('{n}', i.ad)] : null,
      AFF.airalo ? [AFF.airalo, T.affEsim] : null,
    ].filter(Boolean);
    return items.length ? `<section class="aff"><h2>${esc(T.affH)}</h2><ul class="glinks">${items.map(([u, t]) => `<li><a href="${esc(u)}" target="_blank" rel="sponsored noopener">${esc(t)} ↗</a></li>`).join('')}</ul><p class="tiny">${esc(T.affNote)}</p></section>` : '';
  };
  const guideLinks = i => {
    if (L !== 'tr' || !ctx.guides) return '';
    const ids = [GGRP[i.g], VISA.has(i.id) ? 'yunan-adalari-kapida-vize' : null, trOf(i.id).length ? 'turkiyeden-yunan-adalarina-feribot' : 'atina-uzerinden-yunan-adalari', 'yunan-adalari-ne-zaman-gidilir'].filter(x => x && gTitle(x));
    return `<section><h2>${esc(T.navGuides)}</h2><ul class="glinks">${ids.map(x => `<li><a href="/${LP.guides}/${x}/">${esc(gTitle(x))}</a></li>`).join('')}</ul></section>`;
  };
  for (const i of isl) {
    const same = isl.filter(x => x.g === i.g && x.id !== i.id);
    const tr = trOf(i.id), dr = direct(i.id), ex = extra(i.id), hb = hubs(i.id);
    const sx = SEO.islands[i.id] || {}, sfaq = sx.faq || [];
    const title = sx.t || T.pageTitle.replace('{n}', i.ad);
    const desc = sx.desc || (i.sum.length > 155 ? i.sum.slice(0, 152).replace(/\s\S*$/, '') + '…' : i.sum);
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
${PHOTOS_LIVE ? photoStrip(ctx, i.id) : ''}
<div class="band"><div class="wrap cols">
<article class="main">
  <section><h2>${esc(h2do)}</h2><ul class="cards">${i.yap.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul></section>
  <section><h2>${esc(T.whereEat)}</h2><ul class="cards">${i.ye.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul><p class="tiny">${esc(T.venuesNote)}</p></section>
  <section><h2>${esc(T.mustTry)}</h2><p class="chips">${i.lez.map(x => `<span>${esc(x)}</span>`).join('')}</p></section>
  <section><h2>${esc(T.beaches)}</h2><p class="chips">${i.plaj.map(x => `<span>${esc(x)}</span>`).join('')}</p></section>
  ${tr.length ? `<section><h2>${esc(h2tr)}</h2><ul class="cards tr">${tr.map(t => `<li><b><a href="${rUrl(findR(t[0], i.id))}">${esc(TP[t[0]][0])} → ${esc(i.ad)}</a></b>${[t[2], t[3], t[4]].filter(Boolean).map(esc).join(' · ')}${opsLinks(t[3]).length ? `<br>${esc(T.opSites)}: ${opsLinks(t[3]).map(([k, u]) => `<a href="${u}" rel="noopener" target="_blank">${esc(k)} ↗</a>`).join(' · ')}` : ''}</li>`).join('')}</ul><p class="tiny">${esc(T.visaNote)}</p></section>` : ''}
  ${portsSec(i)}
  <section><h2>${esc(T.ferriesOther)}</h2>
    ${dr.length ? (() => { const ds = [...dr].sort((x, y) => durMin(x[1][2]) - durMin(y[1][2])), li = ([o, r]) => `<li><b><a href="${rUrl(findR(i.id, o))}">${esc(i.ad)} → ${esc(byId[o].ad)}</a></b>${esc(r[2])} · ${esc(r[3])} · ${esc(r[4])}<br><a href="https://www.gtp.gr/ferries/${r[5]}" rel="noopener" target="_blank">${esc(T.seeTimetable)}</a></li>`; return `<ul class="cards">${ds.slice(0, 6).map(li).join('')}</ul>${ds.length > 6 ? `<details class="more"><summary>${esc(T.moreRoutes.replace('{n}', ds.length - 6))}</summary><ul class="cards">${ds.slice(6).map(li).join('')}</ul></details>` : ''}`; })() : ''}
    ${ex.length ? `<p><b>${esc(T.alsoIslands)}</b> ${ex.map(([o]) => `<a href="${P}/${o}/">${esc(byId[o].ad)}</a>`).join(', ')}.</p>` : ''}
    ${PR.some(r => r[0] === i.id) ? `<h3>${esc(T.mainlandFerries)}</h3><ul class="cards">${PR.filter(r => r[0] === i.id).map(r => `<li><b><a href="${rUrl(findR(r[1], i.id))}">${esc(HB[r[1]][0])} → ${esc(i.ad)}</a></b>${esc(r[2])} · ${esc(r[3])} · ${esc(r[4])}</li>`).join('')}</ul>` : ''}
    ${hb.length > PR.filter(r => r[0] === i.id).length ? `<p><b>${esc(T.fromMainland)}</b> ${hb.slice(PR.filter(r => r[0] === i.id).length).map(esc).join('; ')}.</p>` : ''}
    <p class="tiny">${esc(T.directExplain)}</p>
  </section>
  ${faqSec(sfaq)}${affBox(i)}${(() => { const rd = (READING[i.id] || []).filter(x => x.lang === L).slice(0, 4); return rd.length ? `<section class="reading"><h2>${esc(T.moreReading)}</h2><ul class="cards">${rd.map(x => `<li><b><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></b>${esc(x.site)} · ${esc(x.note)}</li>`).join('')}</ul></section>` : ''; })()}
  ${guideLinks(i)}
</article>
<aside class="side">
  <h2>${esc(T.othersIn.replace('{g}', GRF[i.g]))}</h2>
  <ul class="isle-list">${same.map(x => `<li><a href="${P}/${x.id}/">${esc(x.ad)}</a></li>`).join('')}</ul>
  <p><a href="${P}/${LP.islands}/">${esc(T.allIslandsArrow)}</a></p>
  ${tripsWith(i.id).length ? `<h2>${esc(IL.homeH)}</h2><ul class="isle-list one">${tripsWith(i.id).map(t => `<li><a href="${tUrl(t)}">${esc(IL.trips[t.id].t)}</a></li>`).join('')}</ul>` : ''}
</aside>
</div></div>`;
    write(`${i.id}/`, shell(ctx, { title, desc, key: 'island:' + i.id, body, ld: [ld, crumbLd([[T.home, `${P}/`], [GRF[i.g], `${P}/${LP.islands}/`], [i.ad, `${P}/${i.id}/`]]), faqLd(sfaq)], img: `/og/${i.id}.jpg` }));
    if (L === 'tr') SITEMAP.push(['island:' + i.id, MAJOR.has(i.id) ? '0.9' : '0.8']);
    n++;
  }

  // --- Feribot hattı sayfaları ---
  const K = { tr: T.secTurkey, gr: T.secMainland, isl: T.secIslands };
  const eur = (x, y) => x === y || y == null ? `${x} €` : `${x}–${y} €`;
  const priceTxt = pr => [T.priceOw.replace('{p}', eur(pr[0], pr[1])), pr[2] != null ? T.priceRt.replace('{p}', eur(pr[2], pr[3])) : '', pr[4] ? T.priceCar.replace('{p}', eur(pr[4])) : ''].filter(Boolean).join(', ');
  const line = r => `<li><a href="${rUrl(r)}"><b>${esc(nm(r.a))} → ${esc(nm(r.b))}</b><span>${esc([r.dur, r.price ? T.priceFrom.replace('{p}', r.price[0] + ' €') : '', r.ops].filter(Boolean).join(' · '))}</span></a></li>`;
  for (const r of ROUTES) {
    const A = nm(r.a), B = nm(r.b), sa = short(A), sb = short(B);
    const fill = s => s.replaceAll('{a}', sa).replaceAll('{b}', sb).replaceAll('{abl}', abl(sa)).replaceAll('{dat}', dat(sb)).replaceAll('{dur}', r.dur || '');
    const h1 = fill(T.routeH1), rx = SEO.routes[r.slug] || {}, title = rx.t || fill(r.price ? T.routeTitleP : T.routeTitle);
    let lead = fill(r.dur ? T.routeLead : T.routeLeadNoDur) + (r.ops ? ' ' + T.operators + ': ' + r.ops + '.' : '') + (r.season ? ' ' + r.season + (/[.!]$/.test(r.season) ? '' : '.') : '');
    lead = lead.replace(/\.\.(?!\.)/g, '.');
    const desc = rx.desc || (lead.length > 158 ? lead.slice(0, 155).replace(/\s\S*$/, '') + '…' : lead);
    const isl2 = [r.a, r.b].filter(x => byId[x]).map(x => byId[x]);
    const fromA = ROUTES.filter(x => x !== r && (x.a === r.a || x.b === r.a));
    const toB = ROUTES.filter(x => x !== r && (x.a === r.b || x.b === r.b));
    const ext = r.url && !r.url.includes('gtp.gr') ? T.sailInfo : T.timetableCta;
    const pinfo = [r.a, r.b].filter(x => byId[x]).map(x => [x, portsOf(x, r.gs, r.a, r.b)]).filter(([, q]) => q);
    const portFact = pinfo.filter(([, q]) => q !== 'multi').map(([x, q]) => `${byId[x].ad}: ${q.map(pn).join(', ')}`).join(' · ');
    const portNotes = pinfo.filter(([, q]) => q === 'multi').map(([x]) => T.portsMulti.replace('{n}', byId[x].ad).replace('{list}', islPorts(x).map(pn).join(', ')));
    const fq = q => fill(q).replaceAll('{dat}', dat(sb));
    const faqs = [
      r.dur ? [fq(T.fqDur), fill(T.faDur).replace(/\.\.$/, '.')] : null,
      r.price ? [fq(T.fqPrice), priceTxt(r.price).replace(/^./, c => c.toLocaleUpperCase(T.sortLocale)) + ' (' + T.priceAdult + '). ' + T.priceNote.replace('{d}', T.priceDate)] : null,
      r.ops ? [fq(T.fqOps), T.faOps.replace('{ops}', r.ops)] : null,
      r.season ? [fq(T.fqSeason), r.season + (/[.!]$/.test(r.season) ? '' : '.')] : null,
      r.k === 'tr' ? [fq(T.fqVisa), T.faVisa.replaceAll('{b}', sb)] : null,
      ...(rx.faq || []),
    ].filter(Boolean);
    const faqHtml = faqs.length ? `<section class="faq"><h2>${esc(T.faqH)}</h2>${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>` : '';
    const body = `
<nav class="crumb band" aria-label="${esc(T.crumb)}"><a href="${P}/">${esc(T.home)}</a> › <a href="${P}/${LP.ferries}/">${esc(T.navFerries)}</a> › <span>${esc(A)} – ${esc(B)}</span></nav>
<section class="hero band"><div class="wrap hero-in">
  <div class="hero-t">
    <p class="kick">${esc(K[r.k])}</p>
    <h1>${esc(h1)}</h1>
    <p class="lead">${esc(lead)}</p>
    <div class="facts">${r.dur ? `<div><b>${esc(T.duration)}</b>${esc(r.dur)}</div>` : ''}${r.ops ? `<div><b>${esc(T.operators)}</b>${esc(r.ops)}</div>` : ''}${r.season ? `<div><b>${esc(T.seasonFreq)}</b>${esc(r.season)}</div>` : ''}${portFact ? `<div><b>${esc(T.portsLabel)}</b>${esc(portFact)}</div>` : ''}${r.price ? `<div><b>${esc(T.price)} (${esc(T.priceAdult)})</b>${esc(priceTxt(r.price).replace(/^./, c => c.toLocaleUpperCase(T.sortLocale)))}</div>` : ''}</div>
    ${r.price ? `<p class="tiny">${esc(T.priceNote.replace('{d}', T.priceDate))}</p>` : ''}
    ${portNotes.map(t => `<p class="tiny">${esc(t)}</p>`).join('')}
    ${opsLinks(r.ops).length ? `<p class="opl"><b>${esc(T.opSites)}:</b> ${opsLinks(r.ops).map(([k, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(k)} ↗</a>`).join(' · ')}</p>` : ''}
    <p class="btns">${r.url ? `<a class="btn" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(ext)} ↗</a>` : ''}<a class="btn ghost" href="${P}/#r=${r.a},${r.b}">${esc(T.planOnMap)}</a></p>
  </div>
  <div class="hero-p">${miniMap(rpt(r.a, r), rpt(r.b, r), sa, sb, r.k, fill(T.mapAlt))}</div>
</div></section>
<div class="band"><div class="wrap cols">
<article class="main">
  ${r.k === 'tr' ? `<p class="note-box">${esc(T.visaNote)}${L === 'tr' && ctx.guides ? ` <a href="/${LP.guides}/yunan-adalari-kapida-vize/">Kapıda vize rehberi →</a> · <a href="/${LP.guides}/turkiyeden-yunan-adalarina-feribot/">Bütün hatlar ve fiyatlar →</a>` : ''}</p>` : ''}
  ${(rx.blocks || []).map(b => `<section class="prose"><h2>${esc(b.h)}</h2>${(b.p || []).map(x => `<p>${fmt(x)}</p>`).join('')}${b.table ? tbl(b.table) : ''}${(b.after || []).map(x => `<p>${fmt(x)}</p>`).join('')}</section>`).join('')}${rx.blocks ? `<p class="tiny">Bu bölümdeki saat ve fiyatlar feribot firmalarının sitelerinden ve yayımladıkları tarifelerden, ${esc(rx.upd)} itibarıyla. Sezona göre değişebilir.</p>` : ''}${isl2.map(x => `<section class="guide"><h2>${esc(T.guideH.replace('{n}', x.ad))}</h2><div class="g-in"><a href="${P}/${x.id}/" class="g-pc" tabindex="-1" aria-hidden="true">${postcard(x, true)}</a><div><p>${esc(x.sum)}</p><p class="tiny"><b>${esc(T.bestTime)}:</b> ${esc(x.zaman)}</p><p><a href="${P}/${x.id}/">${esc(T.guideMore)}</a></p></div></div></section>`).join('')}
  ${fromA.length ? `<section><h2>${esc(fill(T.moreFrom))}</h2><ul class="dir rl">${fromA.slice(0, 12).map(line).join('')}</ul></section>` : ''}
  ${toB.length ? `<section><h2>${esc(fill(T.moreTo))}</h2><ul class="dir rl">${toB.slice(0, 12).map(line).join('')}</ul></section>` : ''}
  ${faqHtml}
  <p class="tiny">${esc(T.directExplain)}</p>
</article>
<aside class="side">
  <h2>${esc(T.navFerries)}</h2>
  <ul class="isle-list one">${ROUTES.filter(x => x.k === r.k && x !== r).slice(0, 14).map(x => `<li><a href="${rUrl(x)}">${esc(short(nm(x.a)))} – ${esc(short(nm(x.b)))}</a></li>`).join('')}</ul>
  <p><a href="${P}/${LP.ferries}/">${esc(T.allRoutes)}</a></p>
</aside>
</div></div>`;
    const ld = crumbLd([[T.home, `${P}/`], [T.navFerries, `${P}/${LP.ferries}/`], [`${A} – ${B}`, rUrl(r)]]);
    write(`${LP.ferries}/${r.slug}/`, shell(ctx, { title, desc, key: 'route:' + r.slug, body, ld: [ld, faqLd(faqs)], img: `/og/${byId[r.b] ? r.b : r.a}.jpg` }));
    if (L === 'tr') SITEMAP.push(['route:' + r.slug, r.k === 'isl' ? '0.6' : '0.7']);
    n++;
  }
  const byHub = Object.keys(HB).map(h => [h, ROUTES.filter(r => r.k === 'gr' && r.a === h)]).filter(([, l]) => l.length);
  const ferBody = `
<section class="hero band"><div class="wrap"><h1>${esc(T.ferriesH1)}</h1><p class="lead">${esc(T.ferriesIntro.replace('{n}', ROUTES.length))}</p><nav class="jump" aria-label="${esc(T.ferriesH1)}">${[['turkiye', T.secTurkey, 'tr'], ['anakara', T.secMainland, 'gr'], ['adalar-arasi', T.secIslands, 'isl']].map(([id, t, k]) => `<a href="#${id}">${esc(t)} <small>${ROUTES.filter(r => r.k === k).length}</small></a>`).join('')}</nav></div></section>
<div class="band"><div class="wrap">
<section id="turkiye"><h2>${esc(T.secTurkey)} <small>${ROUTES.filter(r => r.k === 'tr').length}</small></h2><ul class="dir rl">${ROUTES.filter(r => r.k === 'tr').map(line).join('')}</ul><p class="tiny">${esc(T.visaNote)}</p></section>
<section id="anakara"><h2>${esc(T.secMainland)} <small>${ROUTES.filter(r => r.k === 'gr').length}</small></h2>${byHub.map(([h, l]) => `<h3>${esc(HB[h][0])}</h3><ul class="dir rl">${l.map(line).join('')}</ul>`).join('')}</section>
<section id="adalar-arasi"><h2>${esc(T.secIslands)} <small>${ROUTES.filter(r => r.k === 'isl').length}</small></h2>${Object.keys(GR).map(g => [g, ROUTES.filter(r => r.k === 'isl' && byId[r.a].g === g)]).filter(([, l]) => l.length).map(([g, l]) => `<h3>${esc(GRF[g])}</h3><ul class="dir rl">${l.map(line).join('')}</ul>`).join('')}</section>
<p class="tiny">${esc(T.directExplain)}</p>
</div></div>`;
  write(`${LP.ferries}/`, shell(ctx, { title: T.ferriesTitle, desc: T.ferriesDesc, key: 'ferries', body: ferBody, ld: [crumbLd([[T.home, `${P}/`], [T.navFerries, `${P}/${LP.ferries}/`]])] }));
  if (L === 'tr') SITEMAP.push(['ferries', '0.9']);
  n++;

  // --- Öneriler: hazır rotalar, kime hangi ada, mevsimler, ipuçları ---
  const tripCard = t => `<a class="tcard" href="${tUrl(t)}">${postcard(byId[t.hero], true)}<span class="tc-in"><small>${esc(IL.daysFmt.replace('{n}', t.days))} · ${esc(short(nm(t.stops[0])))}</small><b>${esc(IL.trips[t.id].t)}</b><span>${t.stops.filter((s, k, a) => a.indexOf(s) === k && byId[s]).map(s => esc(byId[s].ad)).join(' · ')}</span></span></a>`;
  const chipsOf = ids => `<p class="ichips">${ids.filter(x => byId[x]).map(x => `<a href="${P}/${x}/">${esc(byId[x].ad)}</a>`).join('')}</p>`;
  for (const t of ID.trips) {
    const c = IL.trips[t.id], legs = t.stops.slice(1).map((b, k) => [t.stops[k], b, findR(t.stops[k], b)]);
    const visa = t.tr ? (t.multi ? IL.multiVisa : IL.singleVisa) : '';
    const body = `
<nav class="crumb band" aria-label="${esc(T.crumb)}"><a href="${P}/">${esc(T.home)}</a> › <a href="${P}/${LP.ideas}/">${esc(IL.h1)}</a> › <span>${esc(c.t)}</span></nav>
<section class="hero band"><div class="wrap hero-in">
  <div class="hero-t">
    <p class="kick">${esc(IL.kick.replace('{n}', t.days))}</p>
    <h1>${esc(c.t)}</h1>
    <p class="lead">${esc(c.s)}</p>
    <div class="facts"><div><b>${esc(IL.total)}</b>${esc(IL.daysFmt.replace('{n}', t.days))}</div><div><b>${esc(IL.startFrom)}</b>${esc(nm(t.stops[0]))}</div></div>
    <p class="btns"><a class="btn" href="${P}/#r=${t.stops[0]},${t.stops[1]}">${esc(T.planOnMap)}</a></p>
  </div>
  <div class="hero-p">${tripMap(t.stops.map(pt), t.stops.map(s => short(nm(s))), t.stops.map(s => TP[s] ? 'tr' : HB[s] ? 'gr' : 'isl'), legs.map(l => l[2] && l[2].k === 'tr' ? 'tr' : 'f'), c.t)}</div>
</div></section>
<div class="band"><div class="wrap cols">
<article class="main">
  ${visa ? `<p class="note-box">${esc(visa)}</p>` : ''}
  <section><h2>${esc(IL.planH)}</h2><ol class="days">${c.plan.map(([d, x]) => `<li><b>${esc(d)}</b>${esc(x)}</li>`).join('')}</ol></section>
  <section><h2>${esc(IL.legsH)}</h2><ul class="cards">${legs.map(([a, b, r]) => `<li><b>${r ? `<a href="${rUrl(r)}">${esc(nm(a))} → ${esc(nm(b))}</a>` : `${esc(nm(a))} → ${esc(nm(b))}`}</b>${r ? esc([r.dur, r.ops].filter(Boolean).join(' · ')) : esc(IL.noLeg)}</li>`).join('')}</ul></section>
  <section><h2>${esc(IL.stopsH)}</h2>${t.stops.filter((s, k, a) => a.indexOf(s) === k && byId[s]).map(s => byId[s]).map(x => `<section class="guide"><h3>${esc(x.ad)}</h3><div class="g-in"><a href="${P}/${x.id}/" class="g-pc" tabindex="-1" aria-hidden="true">${postcard(x, true)}</a><div><p>${esc(x.sum)}</p><p><a href="${P}/${x.id}/">${esc(T.guideMore)}</a></p></div></div></section>`).join('')}</section>
  <p class="tiny">${esc(T.directExplain)}</p>
</article>
<aside class="side">
  <h2>${esc(IL.otherTrips)}</h2>
  <ul class="isle-list one">${ID.trips.filter(x => x !== t).map(x => `<li><a href="${tUrl(x)}">${esc(IL.trips[x.id].t)}</a></li>`).join('')}</ul>
  <p><a href="${P}/${LP.ideas}/">${esc(IL.allIdeas)}</a></p>
</aside>
</div></div>`;
    write(`${LP.ideas}/${t.id}/`, shell(ctx, { title: IL.tripTitle.replace('{t}', c.t).replace('{n}', t.days), desc: c.s.length > 158 ? c.s.slice(0, 155).replace(/\s\S*$/, '') + '…' : c.s, key: 'trip:' + t.id, body, ld: [crumbLd([[T.home, `${P}/`], [IL.h1, `${P}/${LP.ideas}/`], [c.t, tUrl(t)]])], img: `/og/${t.hero}.jpg` }));
    if (L === 'tr') SITEMAP.push(['trip:' + t.id, '0.8']);
    n++;
  }
  const ideasBody = `
<section class="hero band"><div class="wrap"><h1>${esc(IL.h1)}</h1><p class="lead">${esc(IL.intro)}</p>
<p class="jump"><a href="#rotalar">${esc(IL.tripsH)}</a><a href="#kime">${esc(IL.whoH)}</a><a href="#mevsim">${esc(IL.seasonH)}</a><a href="#ipuclari">${esc(IL.tipsH)}</a></p></div></section>
<div class="band"><div class="wrap">
<section id="rotalar"><h2>${esc(IL.tripsH)}</h2><div class="tgrid">${ID.trips.map(tripCard).join('')}</div></section>
<section id="kime"><h2>${esc(IL.whoH)}</h2><div class="wgrid">${IL.who.map(w => `<div class="wcard"><h3>${esc(w.t)}</h3><p>${esc(w.d)}</p>${chipsOf(w.i)}</div>`).join('')}</div></section>
<section id="mevsim"><h2>${esc(IL.seasonH)}</h2><div class="wgrid s2">${IL.seasons.map(w => `<div class="wcard"><h3>${esc(w.t)} <small>${esc(w.m)}</small></h3><p>${esc(w.d)}</p>${chipsOf(w.i)}</div>`).join('')}</div></section>
<section id="ipuclari"><h2>${esc(IL.tipsH)}</h2><div class="faq">${IL.tips.map(q => `<details><summary>${esc(q.q)}</summary><p>${esc(q.a)}</p></details>`).join('')}</div></section>
</div></div>`;
  write(`${LP.ideas}/`, shell(ctx, { title: IL.title, desc: IL.desc, key: 'ideas', body: ideasBody, ld: [crumbLd([[T.home, `${P}/`], [IL.h1, `${P}/${LP.ideas}/`]])] }));
  if (L === 'tr') SITEMAP.push(['ideas', '0.9']);
  n++;


  // --- Rehber yazıları (yalnızca Türkçe) ---
  if (L === 'tr' && ctx.guides) {
    const GD = ctx.guides, gUrl = id => `/${LP.guides}/${id}/`, gById = Object.fromEntries(GD.map(g => [g.id, g]));
    const eur2 = (x, y) => x === y || y == null ? `${x} €` : `${x}–${y} €`;
    const auto = b => {
      if (b.auto === 'trRoutes') {
        const order = Object.keys(TP);
        const rows = ROUTES.filter(r => r.k === 'tr').sort((x, y) => order.indexOf(x.a) - order.indexOf(y.a));
        return `<div class="tblw"><table class="gt"><thead><tr><th>${esc(T.gFrom)} → ${esc(T.gTo)}</th><th>${esc(T.duration)}</th><th>${esc(T.operators)}</th><th>${esc(T.gOneWay)}</th><th>${esc(T.seasonFreq)}</th></tr></thead><tbody>${rows.map(r => `<tr><td><a href="${rUrl(r)}"><b>${esc(nm(r.a))} → ${esc(nm(r.b))}</b></a></td><td>${esc(r.dur || '–')}</td><td>${esc(r.ops || '–')}</td><td>${r.price ? esc(eur2(r.price[0], r.price[1])) : '–'}</td><td>${esc(r.season || '')}</td></tr>`).join('')}</tbody></table></div><p class="tiny">${esc(T.priceNote.replace('{d}', T.priceDate))}</p>`;
      }
      if (b.auto === 'who') return `<div class="wgrid">${IL.who.map(w => `<div class="wcard"><h3>${esc(w.t)}</h3><p>${esc(w.d)}</p>${chipsOf(w.i)}</div>`).join('')}</div>`;
      if (b.auto === 'seasons') return `<div class="wgrid s2">${IL.seasons.map(w => `<div class="wcard"><h3>${esc(w.t)} <small>${esc(w.m)}</small></h3><p>${esc(w.d)}</p>${chipsOf(w.i)}</div>`).join('')}</div>`;
      if (b.auto === 'group') return `<h2>${esc(GRF[b.g])} <small>${isl.filter(i => i.g === b.g).length}</small></h2>` + isl.filter(i => i.g === b.g).map(i => {
        const tr = trOf(i.id);
        return `<section class="guide gisl"><h3><a href="${P}/${i.id}/">${esc(i.ad)}</a> <small>${esc(i.gr.split(' · ')[0])}</small></h3><div class="g-in"><a href="${P}/${i.id}/" class="g-pc" tabindex="-1" aria-hidden="true">${postcard(i, true)}</a><div><p>${esc(i.sum)}</p><p class="tiny"><b>${esc(T.gBest)}:</b> ${esc(i.zaman)} · <b>${esc(T.gHow)}:</b> ${esc(i.ul)}</p>${tr.length ? `<p class="tiny"><b>${esc(T.gFromTr)}:</b> ${tr.map(t => { const r = findR(t[0], t[1]); return r ? `<a href="${rUrl(r)}">${esc(TP[t[0]][0])}</a>` : esc(TP[t[0]][0]); }).join(', ')}</p>` : ''}<p><a href="${P}/${i.id}/">${esc(T.gMore)}</a></p></div></div></section>`;
      }).join('');
      return '';
    };
    const block = b => b.auto ? auto(b) : (b.h ? `<h2>${esc(b.h)}</h2>` : '') + (b.p || []).map(x => `<p>${fmt(x)}</p>`).join('') + (b.table ? tbl(b.table) : '') + (b.list ? `<ul>${b.list.map(x => `<li>${fmt(x)}</li>`).join('')}</ul>` : '') + (b.ol ? `<ol>${b.ol.map(x => `<li>${fmt(x)}</li>`).join('')}</ol>` : '') + (b.chips ? chipsOf(b.chips) : '') + (b.after || []).map(x => `<p>${fmt(x)}</p>`).join('');
    const gCard = g => `<a class="tcard gcard" href="${gUrl(g.id)}">${byId[g.hero] ? postcard(byId[g.hero], true) : ''}<span class="tc-in"><small>${esc(g.kick)}</small><b>${esc(g.h1)}</b><span>${esc(g.desc)}</span></span></a>`;
    const toc = g => g.blocks.filter(b => b.h).map((b, k) => b.h);
    for (const g of GD) {
      const body = `
<nav class="crumb band" aria-label="${esc(T.crumb)}"><a href="${P}/">${esc(T.home)}</a> › <a href="/${LP.guides}/">${esc(T.navGuides)}</a> › <span>${esc(g.h1)}</span></nav>
<section class="hero band"><div class="wrap"><p class="kick">${esc(g.kick)}</p><h1>${esc(g.h1)}</h1><p class="lead">${fmt(g.lead)}</p><p class="tiny">${esc(T.gUpdated.replace('{d}', g.upd))}</p></div></section>
<div class="band"><div class="wrap cols">
<article class="main prose gart">
${g.blocks.map(block).join('\n')}
${g.faq.length ? `<section class="faq"><h2>${esc(T.faqH)}</h2>${g.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${fmt(a)}</p></details>`).join('')}</section>` : ''}
${g.rel.length ? `<section><h2>${esc(T.gRelated)}</h2><div class="tgrid">${g.rel.filter(x => gById[x]).map(x => gCard(gById[x])).join('')}</div></section>` : ''}
</article>
<aside class="side"><h2>${esc(T.navGuides)}</h2><ul class="isle-list one">${GD.map(x => x.id === g.id ? `<li><b>${esc(x.h1)}</b></li>` : `<li><a href="${gUrl(x.id)}">${esc(x.h1)}</a></li>`).join('')}</ul><p><a href="/${LP.guides}/">${esc(T.gAll)}</a></p></aside>
</div></div>`;
      const art = { '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: 'tr', dateModified: g.mod || '2026-12-07', datePublished: g.id === 'dedeagac-atina-feribot' ? g.mod : '2026-12-07', image: `${SITE}/og/${g.hero}.jpg`, author: { '@type': 'Organization', name: T.siteTitle, url: SITE + '/' }, publisher: { '@type': 'Organization', name: T.siteTitle, url: SITE + '/' }, mainEntityOfPage: SITE + gUrl(g.id) };
      const faqClean = g.faq.map(([q, a]) => [q, a.replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1')]);
      write(`${LP.guides}/${g.id}/`, shell(ctx, { title: g.t, desc: g.desc, key: 'guide:' + g.id, body, ld: [crumbLd([[T.home, `${P}/`], [T.navGuides, `/${LP.guides}/`], [g.h1, gUrl(g.id)]]), art, faqLd(faqClean)], img: `/og/${g.hero}.jpg` }));
      SITEMAP.push(['guide:' + g.id, '0.8']);
      n++;
    }
    const kicks = [...new Set(GD.map(g => g.kick))];
    const gBody = `
<section class="hero band"><div class="wrap"><h1>${esc(T.guidesH1)}</h1><p class="lead">${esc(T.guidesIntro)}</p></div></section>
<div class="band"><div class="wrap">${kicks.map(k => `<section><h2>${esc(k)}</h2><div class="tgrid">${GD.filter(g => g.kick === k).map(gCard).join('')}</div></section>`).join('')}</div></div>`;
    write(`${LP.guides}/`, shell(ctx, { title: T.guidesTitle, desc: T.guidesDesc, key: 'guides', body: gBody, ld: [crumbLd([[T.home, `${P}/`], [T.navGuides, `/${LP.guides}/`]])] }));
    SITEMAP.push(['guides', '0.9']);
    n++;
  }
  const dirBody = `
<section class="hero band"><div class="wrap"><h1>${esc(T.dirH1)}</h1><p class="lead">${esc(T.dirIntro)}</p></div></section>
<div class="band"><div class="wrap">${Object.keys(GR).map(g => { const l = isl.filter(i => i.g === g); return `<section id="${g}"><h2>${esc(GRF[g])} <small>${l.length}</small></h2><ul class="dir">${l.map(i => `<li><a href="${P}/${i.id}/"><b>${esc(i.ad)}</b><span>${esc(i.sum)}</span></a></li>`).join('')}</ul></section>`; }).join('')}</div></div>`;
  write(`${LP.islands}/`, shell(ctx, { title: T.dirTitle, desc: T.dirDesc, key: 'islands', body: dirBody }));
  n++;

  const text = (h, inner) => `<section class="hero band"><div class="wrap"><h1>${h}</h1></div></section><div class="band"><div class="wrap prose">${inner}</div></div>`;
  const G = LEGAL[L](UPDATED[L], P, LP, { isl: isl.length, routes: ROUTES.length, tr: Object.keys(TP).length });
  for (const k of ['about', 'contact', 'press', 'privacy', 'terms']) { write(`${LP[k]}/`, shell(ctx, { title: G[k].title, desc: G[k].desc, key: k, body: text(esc(G[k].title), G[k].html) })); n++; }
  if (L === 'tr') SITEMAP.push(['islands', '0.9'], ['about', '0.3'], ['contact', '0.3'], ['press', '0.4'], ['privacy', '0.2'], ['terms', '0.2']);

  if (L === 'tr' && !PHOTOS_LIVE) write('onizleme/fotograflar/', shell(ctx, { title: 'Fotoğraf önizlemesi', desc: '', key: '404', noindex: true, body: `<div class="band"><div class="wrap"><h1>Ada fotoğrafları — önizleme</h1><p>Yayına almadan önce kontrol için. Ada sayfalarında, ada başlığının hemen altında bu şeritler görünecek.</p></div></div>` + Object.keys(ctx.photos || {}).map(id => `<div class="band"><div class="wrap"><h2>${esc(byId[id].ad)}</h2></div></div>` + photoStrip(ctx, id)).join('') }));
  fs.writeFileSync(out + '404.html', shell(ctx, { title: T.nfTitle, desc: '', key: '404', noindex: true, body: text(esc(T.nfTitle), `<p>${esc(T.nfText).replace('{map}', `<a href="${P}/">${esc(T.nfMap)}</a>`).replace('{all}', `<a href="${P}/${LP.islands}/">${esc(T.nfAll)}</a>`)}</p>`) }));
  return n;
}

const LASTMOD = new Date().toISOString().slice(0, 10);
export function writeSitemap(root) {
  const rows = [];
  for (const [key, pr] of SITEMAP) for (const l of (trOnly(key) ? ['tr'] : LANGS))
    rows.push(`<url><loc>${SITE}${urlFor(l, key)}</loc>${(trOnly(key) ? ['tr'] : LANGS).map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}${urlFor(x, key)}"/>`).join('')}<lastmod>${LASTMOD}</lastmod><priority>${pr}</priority></url>`);
  fs.writeFileSync(root + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${rows.join('\n')}\n</urlset>\n`);
}

// Başlık + site adı 65 karakteri geçerse site adını at (Google uzun başlıkları kesiyor; site adı og:site_name'de duruyor)
function fullTitle(title, T) { const f = `${title} | ${T.siteTitle}`; return f.length <= 65 ? f : title; }
function shell(ctx, { title, desc, key, body, ld, noindex, img }) {
  const { L, T, LP } = ctx, P = LP.prefix;
  const nav = `<header class="nav"><div class="wrap nav-in"><a class="logo" href="${P}/">${esc(T.site)}</a><nav aria-label="${esc(T.mainMenu)}"><a href="${P}/">${esc(T.navMap)}</a><a href="${P}/${LP.islands}/">${esc(T.navIslands)}</a><a href="${P}/${LP.ferries}/">${esc(T.navFerries)}</a><a href="${P}/${LP.ideas}/">${esc(T.navIdeas)}</a>${T.navGuides ? `<a href="/${LP.guides}/">${esc(T.navGuides)}</a>` : ''}<a href="${P}/#rota">${esc(T.navPlanner)}</a><a href="${P}/${LP.about}/">${esc(T.navAbout)}</a>${key !== '404' ? langSwitch(ctx, key) : ''}</nav></div></header>`;
  const foot = `<footer class="foot band"><div class="wrap foot-in"><div><b>${esc(T.site)}</b><br>${esc(T.footTag)}.</div><nav aria-label="${esc(T.footMenu)}"><a href="${P}/${LP.islands}/">${esc(T.navAll)}</a><a href="${P}/${LP.ferries}/">${esc(T.navFerries)}</a><a href="${P}/${LP.ideas}/">${esc(T.navIdeas)}</a>${T.navGuides ? `<a href="/${LP.guides}/">${esc(T.navGuides)}</a>` : ''}<a href="${P}/${LP.about}/">${esc(T.navAbout)}</a><a href="${P}/${LP.contact}/">${esc(T.navContact)}</a><a href="${P}/${LP.press}/">${esc(T.navPress)}</a><a href="${P}/${LP.privacy}/">${esc(T.navPrivacy)}</a><a href="${P}/${LP.terms}/">${esc(T.navTerms)}</a></nav><div class="tiny">${esc(T.mapCredit)}</div></div></footer>`;
  return `<!DOCTYPE html>
<html lang="${T.htmlLang}"><head>
<meta charset="utf-8"><meta name='impact-site-verification' value='ee6eb570-e056-449d-aa5b-5c2d04509f55'>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle(title, T))}</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${urlFor(L, key)}">${hreflang(ctx, key)}`}
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website">${noindex ? '' : `<meta property="og:url" content="${SITE}${urlFor(L, key)}">`}${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<meta property="og:locale" content="${T.locale}"><meta property="og:site_name" content="${esc(T.siteTitle)}">
${ogImg(img || '/assets/hero-santorini-1600.jpg', img ? [1200, 630] : [1600, 1067], title)}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
${(ld = ld || (noindex ? null : { '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: `${SITE}${urlFor(L, key)}`, inLanguage: T.htmlLang, isPartOf: { '@type': 'WebSite', name: T.siteTitle, url: `${SITE}${LP.prefix}/` } })) ? [].concat(ld).filter(Boolean).map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('') : ''}
<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "a2c95a4114454ae6bac3414b9f229cc7"}'></script>
</head><body>
${nav}
<main>${body}</main>
${foot}
</body></html>
`;
}

// Yasal ve bilgi sayfaları (her dil için)
const LEGAL = {
  tr: (u, P, LP, N) => ({
    about: { title: 'Hakkında', desc: 'Ege\'nin Adaları nedir, bilgiler nereden geliyor ve nasıl güncelleniyor.', html: `
<p>Ege'nin Adaları, Türkiye'den Yunan adalarına gitmek isteyenler için hazırlanmış bağımsız bir gezi rehberidir. Kiklad ve Onikiada'nın bütün adaları ile en çok gidilen diğer adaları tek haritada toplar; her ada için ne yapılacağını, nerede yemek yeneceğini, hangi plajlara gidileceğini ve oraya nasıl ulaşılacağını anlatır. Site Türkçe, İngilizce ve Yunanca yayımlanır.</p>
<h2>Bilgiler nereden geliyor?</h2>
<p>Adalar arası feribot hatları Greek Travel Pages (gtp.gr) tarifelerinden, Türkiye limanlarından kalkan seferler ise feribot şirketlerinin ve bilet sitelerinin yayımladığı bilgilerden derlenir. Her hattın yanında kaynağına giden bağlantı vardır. Harita verisi Natural Earth'ten alınmıştır.</p>
<p>Tarifeler, mekânlar ve vize uygulamaları değişebilir. Yolculuktan önce bilgileri resmî kaynaklardan kontrol etmenizi öneririz. Hatalı ya da eskimiş bir bilgi görürseniz <a href="${P}/${LP.contact}/">bize yazın</a>.</p>
<h2>Bağımsızlık</h2>
<p>Bu sitede ücretli içerik ya da sponsorlu sıralama yoktur. Ada sayfalarındaki tur ve aktivite bağlantıları ortaklık (affiliate) bağlantısıdır ve "Bu bağlantılar ortaklık bağlantısıdır" notuyla işaretlidir: bu bağlantılardan rezervasyon yapılırsa, ziyaretçiye ek maliyet olmadan küçük bir komisyon alırız. Hangi adaları ve feribot hatlarını önerdiğimizi bu bağlantılar etkilemez.</p>
<p class="tiny">Son güncelleme: ${u}</p>` },
    contact: { title: 'İletişim', desc: 'Ege\'nin Adaları ile iletişim: hata bildirimi, öneri ve iş birlikleri.', html: `
<p>Bir hata, eskimiş bir feribot bilgisi ya da eklenmesini istediğiniz bir ada veya mekân mı var? Aşağıdaki formdan bize yazın. İş birliği ve reklam teklifleri için de aynı formu kullanabilirsiniz.</p>
${contactForm('tr', `${P}/${LP.privacy}/`)}` },
    press: { title: 'Basın ve iş birliği', desc: 'Ege\'nin Adaları ile iş birliği: gezi yazarları, Instagram ortak içerikleri, ada turizm kuruluşları ve basın için veri ve görseller.', html: `
<p>Ege'nin Adaları, Türkiye limanlarından Yunan adalarına feribotla nasıl gidileceğini aktarmalı rotalarıyla birlikte gösteren bağımsız bir rehber. Sitede ${N.isl} ada, ${N.routes} feribot hattı ve ${N.tr} Türk limanı var; içerik Türkçe, İngilizce ve Yunanca. Bilet satmıyoruz: Türk hatlarında yalnızca feribot firmalarının kendi sitelerine bağlantı veriyoruz.</p>
<h2>Gezi yazarları ve içerik üreticileri</h2>
<ul><li><b>Hazır rota bağlantısı:</b> yazınızdaki "nasıl gidilir" bölümüne, rotayı tek tıkla açan bir bağlantı koyabilirsiniz. Örnek: <a href="/#r=kusadasi,mikonos">Kuşadası → Mikonos</a>.</li>
<li><b>Ortak Instagram gönderisi:</b> <a href="https://www.instagram.com/egeninadalari/" rel="noopener">@egeninadalari</a> hesabında, sizin deneyiminizle bizim rota bilgimizi birleştiren ortak (Collab) gönderiler.</li>
<li><b>Okuma önerisi:</b> ada yazılarınıza ilgili ada sayfasından bağlantı verebiliriz.</li></ul>
<h2>Ada turizm kuruluşları ve belediyeler</h2>
<ul><li>Adanızın Türkçe tanıtımını sizinle birlikte kontrol eder, düzeltmelerinizi işleriz.</li>
<li>Etkinlik takviminizi ve izin verdiğiniz resmî fotoğrafları (fotoğrafçı adıyla) ada sayfasına ekleyebiliriz.</li>
<li>Türk ziyaretçiler için sitenizden bize bağlantı vermeniz yeterli; ücret yok.</li></ul>
<h2>Basın</h2>
<p>Feribot hatları, süreler, kapıda vize kapsamındaki adalar ve Türk hatlarının bilet fiyatları gibi verilerimizi haberlerinizde kaynak olarak "egeninadalari.com" belirterek kullanabilirsiniz. Ada fotoğrafları Wikimedia Commons'tan gelir ve her birinin kendi lisansı vardır; fotoğrafçı ve lisansı ayrıca belirtilmelidir.</p>
<h2>Konaklama ve tur işletmeleri</h2>
<p>Ada sayfalarında yer alan öneriler ücretli değildir ve sıralama satılmaz. Adalardaki işletmelerden güncel bilgi ve fotoğraf almaktan memnuniyet duyarız.</p>
<h2>İletişim</h2>
<p>E-posta: <a href="mailto:merhaba@egeninadalari.com">merhaba@egeninadalari.com</a><br>Instagram: <a href="https://www.instagram.com/egeninadalari/" rel="noopener">@egeninadalari</a><br>Ya da <a href="${P}/${LP.contact}/">iletişim formu</a>.</p>` },
    terms: { title: 'Kullanım koşulları', desc: 'Ege\'nin Adaları sitesinin ve sosyal medya hesaplarının kullanım koşulları.', html: `
<p class="tiny">Yürürlük tarihi: ${u}</p>
<p>Ege'nin Adaları (egeninadalari.com), Yunan adalarına ulaşım ve gezi bilgisi veren bağımsız, ücretsiz bir rehberdir. Siteyi ve sosyal medya hesaplarımızı (Instagram ve YouTube @egeninadalari) kullanarak aşağıdaki koşulları kabul etmiş olursunuz.</p>
<h2>Bilgilerin niteliği</h2>
<p>Feribot saatleri, süreleri, sezonları ve fiyatları firmaların ve resmî kaynakların yayımladığı bilgilere dayanır ve özenle güncellenir; ancak firmalar tarifelerini önceden haber vermeden değiştirebilir. Yolculuk öncesinde bilgileri feribot firmasının kendi sitesinden doğrulayın. Sitedeki bilgiler tavsiye niteliğindedir; bunlara dayanarak verilen kararlardan doğabilecek kayıplardan sorumluluk kabul edilmez.</p>
<h2>Bilet ve rezervasyon</h2>
<p>Site bilet satmaz ve rezervasyon almaz. Bilet işlemleri bağlantı verilen firmaların kendi sitelerinde, o firmaların koşullarına göre yapılır.</p>
<h2>Fotoğraflar ve içerik</h2>
<p>Sitedeki metinler ve grafikler Ege'nin Adaları'na aittir. Fotoğraflar, her birinde fotoğrafçısı ve lisansı belirtilerek Wikimedia Commons'taki açık lisanslı eserlerden kullanılır ve kendi lisanslarına tabidir. İçeriği kaynak göstererek ve bağlantı vererek alıntılayabilirsiniz.</p>
<h2>Videolar ve YouTube</h2>
<p>YouTube kanalımızdaki videoları izlerken <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Hizmet Şartları</a> da geçerlidir. Videolarımızı kendi kanalımıza YouTube API Hizmetleri ile yükleriz; bu konudaki ayrıntılar <a href="${P}/${LP.privacy}/">gizlilik politikamızda</a> yer alır.</p>
<h2>Dış bağlantılar</h2>
<p>Bağlantı verilen sitelerin içeriğinden ve koşullarından o siteler sorumludur.</p>
<h2>Değişiklikler ve iletişim</h2>
<p>Bu koşullar gerektiğinde güncellenir; güncel hâli her zaman bu sayfadadır. Sorularınız için <a href="${P}/${LP.contact}/">iletişim formunu</a> kullanabilirsiniz.</p>` },
    privacy: { title: 'Gizlilik ve çerez politikası', desc: 'Ege\'nin Adaları hangi verileri işler, hangi çerezleri kullanır ve haklarınız nelerdir.', html: `
<p class="tiny">Yürürlük tarihi: ${u}</p>
<p>Bu politika, Ege'nin Adaları sitesini ziyaret ettiğinizde hangi kişisel verilerin işlendiğini ve haklarınızı açıklar. 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve Avrupa Birliği Genel Veri Koruma Tüzüğü (GDPR) esas alınmıştır.</p>
<h2>Veri sorumlusu</h2>
<p>Site sahibi: C. O. (Ege'nin Adaları)<br>İletişim: <a href="${P}/${LP.contact}/">iletişim formu</a></p>
<h2>Hangi veriler işleniyor?</h2>
<p>Sitede üyelik ya da yorum alanı yoktur. Her web sitesinde olduğu gibi şu veriler işlenir:</p>
<ul>
<li><b>İletişim formu:</b> Formu doldurursanız adınız, e-posta adresiniz ve mesajınız, yalnızca mesajınıza yanıt verebilmek amacıyla ve onayınıza dayanarak işlenir. Form, Web3Forms hizmeti aracılığıyla site sahibine e-postayla iletilir; sitede saklanmaz. Mesajlar, yazışma tamamlandıktan sonra en geç bir yıl içinde silinir.</li>
<li><b>Barındırma kayıtları:</b> Site GitHub Pages (GitHub, Inc.) üzerinde yayınlanır. GitHub, güvenlik ve hizmetin çalışması için IP adresi gibi sunucu kayıtlarını tutar.</li>
<li><b>Yazı tipleri:</b> Sayfalardaki yazı tipleri Google Fonts üzerinden yüklenir; bu sırada IP adresiniz Google'a iletilir.</li>
<li><b>Fotoğraflar:</b> Ada sayfalarındaki fotoğraflar Wikimedia Commons'tan, fotoğrafçısı ve lisansı belirtilerek kullanılır ve doğrudan Wikimedia sunucularından (upload.wikimedia.org) yüklenir. Bu sırada tarayıcınız, her web sitesine bağlanırken olduğu gibi, IP adresinizi Wikimedia'ya iletir; Wikimedia'nın kendi gizlilik politikası geçerlidir. Biz bu verilere erişmeyiz.</li>
<li><b>Ziyaret istatistikleri:</b> Sitenin kaç kişi tarafından ve hangi sayfaların ziyaret edildiğini görmek için Cloudflare Web Analytics kullanılır. Bu hizmet çerez kullanmaz, sizi tanımlayan bir profil oluşturmaz ve IP adresinizi saklamaz; yalnızca sayfa görüntüleme, yönlendiren site, ülke ve cihaz türü gibi toplu veriler tutulur.</li>
<li><b>Tarayıcıda saklanan ayarlar:</b> Site, çerez yerleştirmez. Harita ve rota planlayıcı tamamen tarayıcınızda çalışır.</li>
</ul>
<h2>Çerezler</h2>
<p>Şu anda sitede çerez kullanılmamaktadır. İleride reklam (örneğin Google AdSense) veya ortaklık bağlantıları eklenirse, bu hizmetler çerez kullanabilir. Bu durumda zorunlu olmayan çerezler için önceden onayınız istenecek ve bu politika güncellenecektir.</p>
<h2>YouTube kanalımız ve YouTube API Hizmetleri</h2>
<p>Ege'nin Adaları, kendi hazırladığı kısa videoları kendi YouTube kanalına (youtube.com/@egeninadalari) yüklemek için YouTube API Hizmetleri'ni kullanır. Bu araç yalnızca site ekibinin kendi kanalı için çalışır; ziyaretçilerin Google hesabına bağlanmaz, ziyaretçilerden YouTube verisi toplamaz ve hiçbir YouTube verisini üçüncü kişilerle paylaşmaz. Kanalın yükleme izni şifreli olarak saklanır ve yalnızca video yüklemek için kullanılır.</p>
<p>YouTube API Hizmetleri'ni kullanarak <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Hizmet Şartları</a>'na tabi olursunuz; Google'ın verileri nasıl işlediği <a href="https://policies.google.com/privacy" rel="noopener">Google Gizlilik Politikası</a>'nda açıklanır. Bir Google hesabının bu araca verdiği izin, <a href="https://myaccount.google.com/connections" rel="noopener">Google hesabı güvenlik ayarlarından</a> istenildiği an geri alınabilir.</p>
<h2>Dış bağlantılar</h2>
<p>Sitede feribot şirketlerine, bilet sitelerine ve fotoğraf arşivlerine bağlantılar vardır. Bu sitelerin kendi gizlilik politikaları geçerlidir. Ortaklık bağlantılarına (ör. GetYourGuide) tıkladığınızda, yönlendirmenin bizden geldiğini o site kendi çerezleriyle kaydeder; bu çerezler bizim sitemizde değil, o sitede yerleştirilir.</p>
<h2>Haklarınız</h2>
<p>KVKK'nın 11. maddesi ve GDPR kapsamında; verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme ve işlemeye itiraz etme haklarına sahipsiniz. Talepleriniz için <a href="${P}/${LP.contact}/">iletişim formunu</a> kullanabilirsiniz.</p>
<h2>Değişiklikler</h2>
<p>Bu politika gerektiğinde güncellenir; güncel hâli her zaman bu sayfadadır.</p>` }
  }),
  en: (u, P, LP, N) => ({
    about: { title: 'About', desc: 'What Aegean Islands is, where the information comes from and how it is kept up to date.', html: `
<p>Aegean Islands is an independent travel guide to the Greek islands. It brings every island of the Cyclades and the Dodecanese, plus the most visited other islands, together on one map, and tells you what to do on each island, where to eat, which beaches to visit and how to get there. The site is published in Turkish, English and Greek, and pays special attention to crossings from the Turkish coast.</p>
<h2>Where does the information come from?</h2>
<p>Island-to-island ferry routes come from Greek Travel Pages (gtp.gr) timetables; sailings from Turkish ports come from information published by ferry operators and ticketing sites. Every route links to its source. Map data is from Natural Earth.</p>
<p>Timetables, venues and visa rules change. Please check official sources before you travel. If you spot something wrong or out of date, <a href="${P}/${LP.contact}/">let us know</a>.</p>
<h2>Independence</h2>
<p>There is no paid content or sponsored ranking on this site. The tour and activity links on island pages are affiliate links and are marked as such: if you book through them, we earn a small commission at no extra cost to you. They do not influence which islands or ferry routes we recommend.</p>
<p class="tiny">Last updated: ${u}</p>` },
    contact: { title: 'Contact', desc: 'Contact Aegean Islands: corrections, suggestions and partnerships.', html: `
<p>Found a mistake, an out-of-date ferry detail, or an island or place you would like us to add? Write to us using the form below. You can use the same form for partnership and advertising enquiries.</p>
${contactForm('en', `${P}/${LP.privacy}/`)}` },
    press: { title: 'Press and partners', desc: 'Work with Aegean Islands: travel writers, Instagram collaborations, island tourism bodies, and data and visuals for the press.', html: `
<p>Aegean Islands (Ege'nin Adaları) is an independent guide that shows how to reach the Greek islands by ferry from Turkish ports, including routes with connections. It covers ${N.isl} islands, ${N.routes} ferry routes and ${N.tr} Turkish ports, in Turkish, English and Greek. We do not sell tickets: for sailings from Turkey we link only to the ferry operators' own websites.</p>
<h2>Travel writers and creators</h2>
<ul><li><b>Ready-made route links:</b> add a link that opens the whole route in one click to the "how to get there" part of your article. Example: <a href="/#r=kusadasi,mikonos">Kuşadası → Mykonos</a>.</li>
<li><b>Instagram collaborations:</b> joint (Collab) posts on <a href="https://www.instagram.com/egeninadalari/" rel="noopener">@egeninadalari</a> that combine your experience with our route information.</li>
<li><b>Further reading:</b> we can link to your island articles from the island's page.</li></ul>
<h2>Island tourism bodies and municipalities</h2>
<ul><li>We will review the Turkish-language description of your island with you and apply your corrections.</li>
<li>We can add your events calendar and official photos you allow us to use (credited) to the island page.</li>
<li>All we ask is a link to us from your site for visitors from Turkey. There is no fee.</li></ul>
<h2>Press</h2>
<p>You may use our data (ferry routes, journey times, islands covered by the visa-on-arrival scheme, fares on Turkish routes) in your reporting, citing "egeninadalari.com". Island photos come from Wikimedia Commons and each has its own licence; credit the photographer and licence separately.</p>
<h2>Hotels and tour operators</h2>
<p>Recommendations on island pages are not paid for and rankings are not for sale. We are always glad to receive up-to-date information and photos from businesses on the islands.</p>
<h2>Contact</h2>
<p>Email: <a href="mailto:merhaba@egeninadalari.com">merhaba@egeninadalari.com</a><br>Instagram: <a href="https://www.instagram.com/egeninadalari/" rel="noopener">@egeninadalari</a><br>Or use the <a href="${P}/${LP.contact}/">contact form</a>.</p>` },
    terms: { title: 'Terms of use', desc: 'Terms of use for the Aegean Islands website and its social media accounts.', html: `
<p class="tiny">Effective date: ${u}</p>
<p>Aegean Islands (egeninadalari.com) is an independent, free guide to getting to and around the Greek islands. By using the website and our social media accounts (Instagram and YouTube @egeninadalari) you accept the terms below.</p>
<h2>Nature of the information</h2>
<p>Ferry times, durations, seasons and fares are based on information published by operators and official sources and are updated carefully, but operators can change their timetables without notice. Please check details on the ferry operator's own website before you travel. The information on the site is for guidance only; no liability is accepted for losses arising from decisions based on it.</p>
<h2>Tickets and bookings</h2>
<p>The site does not sell tickets or take bookings. Tickets are bought on the linked operators' own websites, under their terms.</p>
<h2>Photos and content</h2>
<p>Texts and graphics on the site belong to Aegean Islands. Photos are openly licensed works from Wikimedia Commons, each credited with its photographer and licence, and remain subject to their own licences. You may quote our content with attribution and a link.</p>
<h2>Videos and YouTube</h2>
<p>When you watch videos on our YouTube channel, the <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Terms of Service</a> also apply. We upload our videos to our own channel using YouTube API Services; details are in our <a href="${P}/${LP.privacy}/">privacy policy</a>.</p>
<h2>External links</h2>
<p>Linked websites are responsible for their own content and terms.</p>
<h2>Changes and contact</h2>
<p>These terms are updated when needed; the current version is always on this page. For questions, please use the <a href="${P}/${LP.contact}/">contact form</a>.</p>` },
    privacy: { title: 'Privacy and cookie policy', desc: 'What data Aegean Islands processes, which cookies it uses and your rights.', html: `
<p class="tiny">Effective date: ${u}</p>
<p>This policy explains what personal data is processed when you visit Aegean Islands, and your rights. It is based on the EU General Data Protection Regulation (GDPR) and Turkey's Personal Data Protection Law No. 6698 (KVKK).</p>
<h2>Data controller</h2>
<p>Site owner: C. O. (Aegean Islands / Ege'nin Adaları)<br>Contact: <a href="${P}/${LP.contact}/">contact form</a></p>
<h2>What data is processed?</h2>
<p>The site has no accounts or comments. As with any website, the following data is processed:</p>
<ul>
<li><b>Contact form:</b> If you fill in the form, your name, email and message are processed only so that we can reply, based on your consent. The form is delivered to the site owner by email through the Web3Forms service and is not stored on the site. Messages are deleted at the latest one year after the conversation ends.</li>
<li><b>Hosting logs:</b> The site is published on GitHub Pages (GitHub, Inc.), which keeps server logs such as IP address for security and to run the service.</li>
<li><b>Fonts:</b> Fonts are loaded from Google Fonts, which means your IP address is sent to Google.</li>
<li><b>Photos:</b> Photos on island pages come from Wikimedia Commons, credited with photographer and licence, and load directly from Wikimedia servers (upload.wikimedia.org). As with any website, your browser sends your IP address to Wikimedia when it loads them; Wikimedia's own privacy policy applies. We have no access to this data.</li>
<li><b>Visit statistics:</b> We use Cloudflare Web Analytics to see how many people visit the site and which pages they view. It uses no cookies, builds no profile of you and does not store your IP address; it only keeps aggregate data such as page views, referring site, country and device type.</li>
<li><b>Browser storage:</b> The site sets no cookies. The map and route planner run entirely in your browser.</li>
</ul>
<h2>Cookies</h2>
<p>The site currently uses no cookies. If advertising (for example Google AdSense) or affiliate links are added in future, those services may use cookies. In that case we will ask for your consent to non-essential cookies first and update this policy.</p>
<h2>Our YouTube channel and YouTube API Services</h2>
<p>Aegean Islands uses YouTube API Services to upload its own short videos to its own YouTube channel (youtube.com/@egeninadalari). The tool works only for the site team's own channel: it does not connect to visitors' Google accounts, does not collect any YouTube data from visitors and does not share any YouTube data with third parties. The channel's upload authorisation is stored encrypted and is used only to upload videos.</p>
<p>By using YouTube API Services you are bound by the <a href="https://www.youtube.com/t/terms" rel="noopener">YouTube Terms of Service</a>; how Google handles data is described in the <a href="https://policies.google.com/privacy" rel="noopener">Google Privacy Policy</a>. Access granted by a Google account to this tool can be revoked at any time from the <a href="https://myaccount.google.com/connections" rel="noopener">Google account security settings</a>.</p>
<h2>External links</h2>
<p>The site links to ferry operators, ticketing sites and photo archives. Their own privacy policies apply. When you click an affiliate link (for example GetYourGuide), that site records with its own cookies that you came from us; those cookies are set on that site, not on ours.</p>
<h2>Your rights</h2>
<p>Under the GDPR and KVKK you have the right to know whether your data is processed, to request information, to ask for it to be corrected or erased, and to object to processing. Use the <a href="${P}/${LP.contact}/">contact form</a>.</p>
<h2>Changes</h2>
<p>This policy is updated when needed; the current version is always on this page.</p>` }
  }),
  el: (u, P, LP, N) => ({
    about: { title: 'Σχετικά', desc: 'Τι είναι τα Νησιά του Αιγαίου, από πού προέρχονται οι πληροφορίες και πώς ενημερώνονται.', html: `
<p>Τα Νησιά του Αιγαίου είναι ένας ανεξάρτητος ταξιδιωτικός οδηγός για τα ελληνικά νησιά. Συγκεντρώνει σε έναν χάρτη όλα τα νησιά των Κυκλάδων και των Δωδεκανήσων, μαζί με τα πιο δημοφιλή άλλα νησιά, και για το καθένα παρουσιάζει τι να κάνετε, πού να φάτε, ποιες παραλίες να επισκεφθείτε και πώς θα φτάσετε. Ο ιστότοπος δημοσιεύεται στα τουρκικά, τα αγγλικά και τα ελληνικά.</p>
<h2>Από πού προέρχονται οι πληροφορίες;</h2>
<p>Οι ακτοπλοϊκές γραμμές μεταξύ νησιών προέρχονται από τα προγράμματα του Greek Travel Pages (gtp.gr)· τα δρομολόγια από τα τουρκικά λιμάνια από στοιχεία που δημοσιεύουν οι ακτοπλοϊκές εταιρείες και οι ιστότοποι εισιτηρίων. Κάθε γραμμή παραπέμπει στην πηγή της. Τα δεδομένα του χάρτη προέρχονται από το Natural Earth.</p>
<p>Τα δρομολόγια, τα καταστήματα και οι κανόνες βίζας αλλάζουν. Ελέγξτε τις επίσημες πηγές πριν ταξιδέψετε. Αν δείτε κάτι λάθος ή παρωχημένο, <a href="${P}/${LP.contact}/">γράψτε μας</a>.</p>
<h2>Ανεξαρτησία</h2>
<p>Ο ιστότοπος δεν έχει πληρωμένο περιεχόμενο ούτε χορηγούμενες κατατάξεις. Οι σύνδεσμοι για εκδρομές και δραστηριότητες στις σελίδες των νησιών είναι σύνδεσμοι συνεργατών (affiliate) και επισημαίνονται: αν κάνετε κράτηση μέσω αυτών, λαμβάνουμε μια μικρή προμήθεια χωρίς επιπλέον κόστος για εσάς. Δεν επηρεάζουν ποια νησιά ή δρομολόγια προτείνουμε.</p>
<p class="tiny">Τελευταία ενημέρωση: ${u}</p>` },
    contact: { title: 'Επικοινωνία', desc: 'Επικοινωνία με τα Νησιά του Αιγαίου: διορθώσεις, προτάσεις και συνεργασίες.', html: `
<p>Βρήκατε κάποιο λάθος, ένα παρωχημένο δρομολόγιο ή ένα νησί ή μέρος που θέλετε να προσθέσουμε; Γράψτε μας μέσω της παρακάτω φόρμας. Χρησιμοποιήστε την ίδια φόρμα και για συνεργασίες ή διαφήμιση.</p>
${contactForm('el', `${P}/${LP.privacy}/`)}` },
    press: { title: 'Τύπος και συνεργασίες', desc: 'Συνεργαστείτε με τα Νησιά του Αιγαίου: ταξιδιωτικοί συντάκτες, κοινές αναρτήσεις στο Instagram, τουριστικοί φορείς νησιών, δεδομένα και εικόνες για τον Τύπο.', html: `
<p>Τα Νησιά του Αιγαίου (Ege'nin Adaları) είναι ένας ανεξάρτητος οδηγός που δείχνει πώς φτάνει κανείς με πλοίο από τα τουρκικά λιμάνια στα ελληνικά νησιά, και με ανταποκρίσεις. Καλύπτει ${N.isl} νησιά, ${N.routes} ακτοπλοϊκές γραμμές και ${N.tr} τουρκικά λιμάνια, στα τουρκικά, αγγλικά και ελληνικά. Δεν πουλάμε εισιτήρια: για τα δρομολόγια από την Τουρκία παραπέμπουμε μόνο στις ιστοσελίδες των ίδιων των ακτοπλοϊκών εταιρειών.</p>
<h2>Ταξιδιωτικοί συντάκτες και δημιουργοί</h2>
<ul><li><b>Έτοιμοι σύνδεσμοι διαδρομής:</b> προσθέστε στο κομμάτι «πώς θα πάτε» του άρθρου σας έναν σύνδεσμο που ανοίγει όλη τη διαδρομή με ένα κλικ. Παράδειγμα: <a href="/#r=kusadasi,mikonos">Κουσάντασι → Μύκονος</a>.</li>
<li><b>Συνεργασίες στο Instagram:</b> κοινές αναρτήσεις (Collab) στο <a href="https://www.instagram.com/egeninadalari/" rel="noopener">@egeninadalari</a> που συνδυάζουν τη δική σας εμπειρία με τις πληροφορίες μας για τις διαδρομές.</li>
<li><b>Περαιτέρω ανάγνωση:</b> μπορούμε να παραπέμπουμε στα άρθρα σας από τη σελίδα του νησιού.</li></ul>
<h2>Τουριστικοί φορείς και δήμοι των νησιών</h2>
<ul><li>Ελέγχουμε μαζί σας την τουρκική περιγραφή του νησιού σας και ενσωματώνουμε τις διορθώσεις σας.</li>
<li>Μπορούμε να προσθέσουμε στη σελίδα του νησιού το ημερολόγιο εκδηλώσεών σας και επίσημες φωτογραφίες που μας επιτρέπετε να χρησιμοποιήσουμε (με αναφορά δημιουργού).</li>
<li>Το μόνο που ζητάμε είναι ένας σύνδεσμος προς εμάς από την ιστοσελίδα σας για τους επισκέπτες από την Τουρκία. Δεν υπάρχει χρέωση.</li></ul>
<h2>Τύπος</h2>
<p>Μπορείτε να χρησιμοποιείτε τα δεδομένα μας (ακτοπλοϊκές γραμμές, διάρκειες ταξιδιού, νησιά του προγράμματος βίζας στην πύλη, ναύλοι στις τουρκικές γραμμές) αναφέροντας ως πηγή το «egeninadalari.com». Οι φωτογραφίες των νησιών προέρχονται από το Wikimedia Commons και η καθεμία έχει τη δική της άδεια· αναφέρετε ξεχωριστά τον φωτογράφο και την άδεια.</p>
<h2>Καταλύματα και τουριστικές επιχειρήσεις</h2>
<p>Οι προτάσεις στις σελίδες των νησιών δεν είναι πληρωμένες και η σειρά κατάταξης δεν πωλείται. Θα χαρούμε να λάβουμε επίκαιρες πληροφορίες και φωτογραφίες από επιχειρήσεις στα νησιά.</p>
<h2>Επικοινωνία</h2>
<p>Email: <a href="mailto:merhaba@egeninadalari.com">merhaba@egeninadalari.com</a><br>Instagram: <a href="https://www.instagram.com/egeninadalari/" rel="noopener">@egeninadalari</a><br>Ή χρησιμοποιήστε τη <a href="${P}/${LP.contact}/">φόρμα επικοινωνίας</a>.</p>` },
    terms: { title: 'Όροι χρήσης', desc: 'Όροι χρήσης του ιστότοπου Νησιά του Αιγαίου και των λογαριασμών του στα μέσα κοινωνικής δικτύωσης.', html: `
<p class="tiny">Ημερομηνία ισχύος: ${u}</p>
<p>Τα Νησιά του Αιγαίου (egeninadalari.com) είναι ένας ανεξάρτητος, δωρεάν οδηγός για τη μετάβαση και τις μετακινήσεις στα ελληνικά νησιά. Χρησιμοποιώντας τον ιστότοπο και τους λογαριασμούς μας στα μέσα κοινωνικής δικτύωσης (Instagram και YouTube @egeninadalari) αποδέχεστε τους παρακάτω όρους.</p>
<h2>Φύση των πληροφοριών</h2>
<p>Τα δρομολόγια, οι διάρκειες, οι περίοδοι λειτουργίας και οι τιμές των πλοίων βασίζονται σε πληροφορίες που δημοσιεύουν οι εταιρείες και επίσημες πηγές και ενημερώνονται με προσοχή, όμως οι εταιρείες μπορούν να αλλάξουν τα δρομολόγιά τους χωρίς προειδοποίηση. Επιβεβαιώστε τις πληροφορίες στον ιστότοπο της ναυτιλιακής εταιρείας πριν ταξιδέψετε. Οι πληροφορίες έχουν ενδεικτικό χαρακτήρα· δεν αναλαμβάνεται ευθύνη για απώλειες από αποφάσεις που βασίζονται σε αυτές.</p>
<h2>Εισιτήρια και κρατήσεις</h2>
<p>Ο ιστότοπος δεν πουλά εισιτήρια ούτε δέχεται κρατήσεις. Τα εισιτήρια αγοράζονται στους ιστότοπους των εταιρειών στις οποίες παραπέμπουμε, σύμφωνα με τους δικούς τους όρους.</p>
<h2>Φωτογραφίες και περιεχόμενο</h2>
<p>Τα κείμενα και τα γραφικά του ιστότοπου ανήκουν στα Νησιά του Αιγαίου. Οι φωτογραφίες είναι έργα με ανοιχτή άδεια από το Wikimedia Commons, με αναφορά φωτογράφου και άδειας σε καθεμία, και υπόκεινται στις δικές τους άδειες. Μπορείτε να παραθέτετε το περιεχόμενό μας με αναφορά της πηγής και σύνδεσμο.</p>
<h2>Βίντεο και YouTube</h2>
<p>Όταν παρακολουθείτε βίντεο στο κανάλι μας στο YouTube ισχύουν και οι <a href="https://www.youtube.com/t/terms" rel="noopener">Όροι Παροχής Υπηρεσιών του YouTube</a>. Ανεβάζουμε τα βίντεό μας στο δικό μας κανάλι μέσω των υπηρεσιών YouTube API· λεπτομέρειες στην <a href="${P}/${LP.privacy}/">πολιτική απορρήτου</a>.</p>
<h2>Εξωτερικοί σύνδεσμοι</h2>
<p>Οι ιστότοποι στους οποίους παραπέμπουμε ευθύνονται για το δικό τους περιεχόμενο και τους όρους τους.</p>
<h2>Αλλαγές και επικοινωνία</h2>
<p>Οι όροι ενημερώνονται όταν χρειάζεται· η τρέχουσα μορφή βρίσκεται πάντα σε αυτή τη σελίδα. Για ερωτήσεις χρησιμοποιήστε τη <a href="${P}/${LP.contact}/">φόρμα επικοινωνίας</a>.</p>` },
    privacy: { title: 'Πολιτική απορρήτου και cookies', desc: 'Ποια δεδομένα επεξεργάζονται τα Νησιά του Αιγαίου, ποια cookies χρησιμοποιούνται και ποια είναι τα δικαιώματά σας.', html: `
<p class="tiny">Ημερομηνία ισχύος: ${u}</p>
<p>Η πολιτική αυτή εξηγεί ποια προσωπικά δεδομένα υποβάλλονται σε επεξεργασία όταν επισκέπτεστε τα Νησιά του Αιγαίου και ποια είναι τα δικαιώματά σας. Βασίζεται στον Γενικό Κανονισμό Προστασίας Δεδομένων της ΕΕ (ΓΚΠΔ/GDPR) και στον τουρκικό νόμο 6698 για την προστασία προσωπικών δεδομένων (KVKK).</p>
<h2>Υπεύθυνος επεξεργασίας</h2>
<p>Ιδιοκτήτης: C. O. (Νησιά του Αιγαίου / Ege'nin Adaları)<br>Επικοινωνία: <a href="${P}/${LP.contact}/">φόρμα επικοινωνίας</a></p>
<h2>Ποια δεδομένα υποβάλλονται σε επεξεργασία;</h2>
<p>Ο ιστότοπος δεν έχει λογαριασμούς ή σχόλια. Όπως σε κάθε ιστότοπο, υποβάλλονται σε επεξεργασία τα εξής δεδομένα:</p>
<ul>
<li><b>Φόρμα επικοινωνίας:</b> Αν συμπληρώσετε τη φόρμα, το όνομα, το email και το μήνυμά σας υποβάλλονται σε επεξεργασία μόνο για να σας απαντήσουμε, με βάση τη συγκατάθεσή σας. Η φόρμα αποστέλλεται στον ιδιοκτήτη του ιστότοπου με email μέσω της υπηρεσίας Web3Forms και δεν αποθηκεύεται στον ιστότοπο. Τα μηνύματα διαγράφονται το αργότερο ένα έτος μετά το τέλος της επικοινωνίας.</li>
<li><b>Αρχεία φιλοξενίας:</b> Ο ιστότοπος δημοσιεύεται στο GitHub Pages (GitHub, Inc.), το οποίο τηρεί αρχεία καταγραφής διακομιστή, όπως διεύθυνση IP, για λόγους ασφάλειας και λειτουργίας.</li>
<li><b>Γραμματοσειρές:</b> Οι γραμματοσειρές φορτώνονται από το Google Fonts, οπότε η διεύθυνση IP σας αποστέλλεται στη Google.</li>
<li><b>Φωτογραφίες:</b> Οι φωτογραφίες στις σελίδες των νησιών προέρχονται από το Wikimedia Commons, με αναφορά φωτογράφου και άδειας, και φορτώνονται απευθείας από τους διακομιστές της Wikimedia (upload.wikimedia.org). Όπως με κάθε ιστότοπο, ο φυλλομετρητής σας στέλνει τη διεύθυνση IP σας στη Wikimedia· ισχύει η πολιτική απορρήτου της Wikimedia. Δεν έχουμε πρόσβαση σε αυτά τα δεδομένα.</li>
<li><b>Στατιστικά επισκέψεων:</b> Χρησιμοποιούμε το Cloudflare Web Analytics για να βλέπουμε πόσοι επισκέπτονται τον ιστότοπο και ποιες σελίδες διαβάζουν. Δεν χρησιμοποιεί cookies, δεν δημιουργεί προφίλ σας και δεν αποθηκεύει τη διεύθυνση IP σας· τηρεί μόνο συγκεντρωτικά στοιχεία, όπως προβολές σελίδων, ιστότοπο παραπομπής, χώρα και τύπο συσκευής.</li>
<li><b>Αποθήκευση στο πρόγραμμα περιήγησης:</b> Ο ιστότοπος δεν τοποθετεί cookies. Ο χάρτης και ο σχεδιασμός διαδρομής λειτουργούν εξ ολοκλήρου στον υπολογιστή σας.</li>
</ul>
<h2>Cookies</h2>
<p>Προς το παρόν ο ιστότοπος δεν χρησιμοποιεί cookies. Αν στο μέλλον προστεθούν διαφημίσεις (π.χ. Google AdSense) ή συνεργατικοί σύνδεσμοι, οι υπηρεσίες αυτές ενδέχεται να χρησιμοποιούν cookies. Τότε θα ζητήσουμε πρώτα τη συγκατάθεσή σας για τα μη απαραίτητα cookies και θα ενημερώσουμε αυτή την πολιτική.</p>
<h2>Το κανάλι μας στο YouTube και οι υπηρεσίες YouTube API</h2>
<p>Τα Νησιά του Αιγαίου χρησιμοποιούν τις υπηρεσίες YouTube API για να ανεβάζουν τα δικά τους σύντομα βίντεο στο δικό τους κανάλι YouTube (youtube.com/@egeninadalari). Το εργαλείο λειτουργεί μόνο για το κανάλι της ομάδας του ιστότοπου: δεν συνδέεται με λογαριασμούς Google των επισκεπτών, δεν συλλέγει δεδομένα YouTube από επισκέπτες και δεν μοιράζεται δεδομένα YouTube με τρίτους. Η άδεια μεταφόρτωσης του καναλιού αποθηκεύεται κρυπτογραφημένη και χρησιμοποιείται μόνο για τη μεταφόρτωση βίντεο.</p>
<p>Χρησιμοποιώντας τις υπηρεσίες YouTube API δεσμεύεστε από τους <a href="https://www.youtube.com/t/terms" rel="noopener">Όρους Παροχής Υπηρεσιών του YouTube</a>· ο τρόπος με τον οποίο η Google επεξεργάζεται δεδομένα περιγράφεται στην <a href="https://policies.google.com/privacy" rel="noopener">Πολιτική Απορρήτου της Google</a>. Η άδεια που έχει δώσει ένας λογαριασμός Google σε αυτό το εργαλείο μπορεί να ανακληθεί οποιαδήποτε στιγμή από τις <a href="https://myaccount.google.com/connections" rel="noopener">ρυθμίσεις ασφαλείας του λογαριασμού Google</a>.</p>
<h2>Εξωτερικοί σύνδεσμοι</h2>
<p>Ο ιστότοπος παραπέμπει σε ακτοπλοϊκές εταιρείες, ιστότοπους εισιτηρίων και αρχεία φωτογραφιών. Ισχύουν οι δικές τους πολιτικές απορρήτου. Όταν πατάτε έναν σύνδεσμο συνεργάτη (π.χ. GetYourGuide), ο ιστότοπος αυτός καταγράφει με δικά του cookies ότι ήρθατε από εμάς· τα cookies αυτά τοποθετούνται σε εκείνον τον ιστότοπο, όχι στον δικό μας.</p>
<h2>Τα δικαιώματά σας</h2>
<p>Σύμφωνα με τον ΓΚΠΔ και τον KVKK έχετε δικαίωμα να μάθετε αν υποβάλλονται σε επεξεργασία δεδομένα σας, να ζητήσετε πληροφορίες, διόρθωση ή διαγραφή και να αντιταχθείτε στην επεξεργασία. Χρησιμοποιήστε τη <a href="${P}/${LP.contact}/">φόρμα επικοινωνίας</a>.</p>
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
.btns{display:flex;flex-wrap:wrap;gap:10px}.btn.ghost{background:transparent;color:var(--ink);border:1.5px solid var(--line)}
.mm{width:100%;height:auto;border-radius:18px;display:block;box-shadow:0 18px 40px -24px #0a2a5a;background:#1e62b5}
.mml text{font-family:Manrope,sans-serif;font-weight:700;fill:#fff;paint-order:stroke;stroke:#0b3c75;stroke-width:.3em;stroke-linejoin:round}
.note-box{background:var(--card);border-left:3px solid #17a34a;border-radius:0 12px 12px 0;padding:12px 14px;font-size:15px}
.guide .g-in{display:grid;grid-template-columns:220px minmax(0,1fr);gap:18px;align-items:start}.guide .g-in p{margin:0 0 8px}
.g-pc svg{width:100%;height:auto;border-radius:12px;display:block}
@media(max-width:600px){.guide .g-in{grid-template-columns:minmax(0,1fr)}}
.rl a span{display:block}.dir.rl{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))}
h3{font-size:19px;margin:22px 0 10px}
.isle-list.one{columns:1}
.wrap>section:first-child>h2{margin-top:0}.hero .wrap>.lead:last-child{margin-bottom:0}
.opl{font-size:15px}
.tgrid,.wgrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.wgrid.s2{grid-template-columns:repeat(2,minmax(0,1fr))}@media(max-width:900px){.tgrid,.wgrid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:600px){.tgrid,.wgrid,.wgrid.s2{grid-template-columns:minmax(0,1fr)}}
.tcard{display:flex;flex-direction:column;background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;color:var(--ink);text-decoration:none;transition:transform .15s,border-color .15s}
.tcard:hover{transform:translateY(-2px);border-color:var(--pink)}.tcard svg{display:block;width:100%;height:auto}
.tc-in{display:grid;gap:4px;padding:12px 14px 16px}.tc-in small{color:var(--pink);font-weight:700;font-size:13px}.tc-in b{font-size:18px;line-height:1.25}.tc-in span{color:var(--soft);font-size:14px}

.wcard{background:var(--card);border-radius:16px;padding:16px 18px}.wcard h3{margin:0 0 6px}.wcard h3 small{font:600 13px Manrope,sans-serif;color:var(--soft)}.wcard p{margin:0 0 10px}
.ichips{display:flex;flex-wrap:wrap;gap:6px;margin:0}.ichips a{background:var(--bg);border:1px solid var(--line);border-radius:99px;padding:6px 12px;font-size:14px;text-decoration:none;color:var(--ink);min-height:36px;display:inline-flex;align-items:center}.ichips a:hover{border-color:var(--pink)}
.faq details{border-bottom:1px solid var(--line);padding:4px 0}.faq summary{cursor:pointer;font-weight:700;padding:12px 0;min-height:44px;font-size:17px}.faq p{margin:0 0 14px;max-width:760px}
.jump{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.jump a{border:1.5px solid var(--line);border-radius:99px;padding:8px 14px;text-decoration:none;color:var(--ink);font-weight:600;min-height:44px;display:inline-flex;align-items:center}
.days{list-style:none;padding:0;margin:0;display:grid;gap:10px;counter-reset:d}.days li{background:var(--card);border-left:3px solid var(--pink);border-radius:0 12px 12px 0;padding:12px 14px}.days li b{display:block}
.pgal{padding-top:0!important;padding-bottom:8px!important}.pg-row{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 12px;-webkit-overflow-scrolling:touch}.pg-row figure{flex:0 0 min(380px,85vw);margin:0;scroll-snap-align:start;background:var(--card);border-radius:14px;overflow:hidden}.pg-row img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:var(--line)}.pg-row figcaption{padding:10px 12px 12px;font-size:15px;line-height:1.35}.pg-row small{display:block;margin-top:4px;font-size:12px;color:var(--soft)}section+section{margin-top:28px}.mmn{fill:#fff!important;stroke:none!important;font-weight:800}
.more summary{cursor:pointer;font-weight:700;color:var(--link);padding:10px 0}.more .cards{margin-top:4px}.opl a{font-weight:600}
.blank{background:#fff3b0;color:#5a4a00;padding:1px 6px;border-radius:4px}
.cform{display:grid;gap:14px;max-width:560px;margin:18px 0 8px}.cform label{display:grid;gap:6px;font-weight:600;font-size:.95rem}.cform input,.cform select,.cform textarea{font:inherit;font-weight:400;padding:10px 12px;border:1px solid #c9d3e3;border-radius:10px;background:#fff;color:inherit}.cform textarea{resize:vertical}.cform input:focus,.cform select:focus,.cform textarea:focus{outline:2px solid #2f7fd8;outline-offset:1px}.cform .ck{display:flex;gap:10px;align-items:flex-start;font-weight:400;font-size:.9rem}.cform .ck input{margin-top:2px;width:18px;height:18px;padding:0;flex:none;accent-color:#1f5fae}.cform button{justify-self:start;font:inherit;font-weight:700;background:#1f5fae;color:#fff;border:0;border-radius:999px;padding:11px 26px;cursor:pointer}.cform button:disabled{opacity:.6}.cform .hp{position:absolute;left:-9999px}.cmsg{margin:0}.tblw{overflow-x:auto;margin:14px 0}.gt{border-collapse:collapse;width:100%;font-size:.92rem}.gt th,.gt td{text-align:left;padding:9px 10px;border-bottom:1px solid #dfe6f0;vertical-align:top}.gt th{background:#f2f6fb;font-weight:700;white-space:nowrap}.gt td:nth-child(4){white-space:nowrap;font-weight:700}.gart h2{margin-top:1.6em}.gart ol,.gart ul{padding-left:1.3em}.gart li{margin:.35em 0}.gisl h3{margin:0 0 6px}.gisl h3 small{color:#6b7a90;font-weight:400;font-size:.8em}.gcard .tc-in span{font-size:.9rem}.glinks{padding-left:1.2em}.glinks li{margin:.3em 0}.faq details{border-top:1px solid #dfe6f0;padding:12px 0}.faq details:last-child{border-bottom:1px solid #dfe6f0}.faq summary{cursor:pointer;font-weight:700;list-style:none}.faq summary::-webkit-details-marker{display:none}.faq summary::after{content:'+';float:right;color:#1f5fae;font-size:1.2em;line-height:1}.faq details[open] summary::after{content:'−'}.faq details p{margin:8px 0 0}.cmsg.ok{color:#1b7a3a}.cmsg.err{color:#b3261e}
.foot{background:var(--sea);color:#dbe8f8;font-size:15px;margin-top:32px}
.foot-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px}
.foot a{color:#fff;margin-right:16px;display:inline-block;padding:4px 0}.foot .tiny{color:#b9cde6}
.spin{animation:sp 14s linear infinite;transform-box:fill-box;transform-origin:center}@keyframes sp{to{transform:rotate(360deg)}}.bob{animation:bb 4s ease-in-out infinite}@keyframes bb{50%{transform:translateY(3px)}}.fly{animation:fl 9s ease-in-out infinite}@keyframes fl{50%{transform:translate(18px,-6px)}}.flow{stroke-dasharray:6 6;animation:fw 1s linear infinite}@keyframes fw{to{stroke-dashoffset:-12}}.smoke{animation:sm 6s ease-out infinite;transform-box:fill-box;transform-origin:center;opacity:0}@keyframes sm{0%{opacity:0;transform:translateY(0) scale(.6)}30%{opacity:.8}100%{opacity:0;transform:translateY(-40px) scale(1.6)}}.blink{animation:bl 3s ease-in-out infinite}@keyframes bl{50%{fill:#ffd34d}}.swim{animation:sw 12s ease-in-out infinite}@keyframes sw{50%{transform:translateX(40px)}}.shim{animation:shm 6s ease-in-out infinite}@keyframes shm{50%{transform:translateX(-14px)}}.glow{animation:gl 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes gl{50%{transform:scale(1.12)}}.jump{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.jump a{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;background:#fff;border:1px solid #d5dfec;color:var(--ink,#16233a);font-weight:700;text-decoration:none;font-size:15px}.jump a:hover{border-color:var(--sea,#1f5fbf);color:var(--sea,#1f5fbf)}.jump small{font-weight:600;color:#6b7a90}#turkiye,#anakara,#adalar-arasi{scroll-margin-top:90px}html{scroll-behavior:smooth}@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

// --- SEO yardımcıları ---
export const ogImg = (src, [w, h], alt) => `<meta property="og:image" content="${SITE}${src}"><meta property="og:image:width" content="${w}"><meta property="og:image:height" content="${h}"><meta property="og:image:alt" content="${esc(alt)}"><meta name="twitter:card" content="summary_large_image">`;
export const faqLd = faqs => faqs.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) } : null;
export const crumbLd = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, url], k) => ({ '@type': 'ListItem', position: k + 1, name, item: SITE + url })) });
// Bütün hatlar: Türkiye limanı → ada, anakara limanı → ada, ada ↔ ada. Adres: kalkış-varış kimlikleri.
export function routesOf(S) {
  return [
    ...S.TRR.map(t => ({ k: 'tr', a: t[0], b: t[1], dur: t[2], ops: t[3], season: t[4], url: t[5], gs: t[6], price: (S.TRP || {})[t[0] + '-' + t[1]] })),
    ...S.PR.map(r => ({ k: 'gr', a: r[1], b: r[0], dur: r[2], ops: r[3], season: r[4], gs: r[5], url: 'https://www.gtp.gr/ferries/' + r[5] })),
    ...S.R.map(r => ({ k: 'isl', a: r[0], b: r[1], dur: r[2], ops: r[3], season: r[4], gs: r[5], url: 'https://www.gtp.gr/ferries/' + r[5] }))
  ].map(r => ({ ...r, slug: `${r.a}-${r.b}` }));
}
// Hattın küçük haritası: ortak taban harita (assets/basemap.svg) üzerine çizgi
function miniMap(pa, pb, la, lb, k, alt) {
  let x0 = Math.min(pa[0], pb[0]), x1 = Math.max(pa[0], pb[0]), y0 = Math.min(pa[1], pb[1]), y1 = Math.max(pa[1], pb[1]);
  let w = x1 - x0, h = y1 - y0; const pad = Math.max(40, Math.max(w, h) * .35);
  x0 -= pad; y0 -= pad; w += 2 * pad; h += 2 * pad;
  const ar = 600 / 420; if (w / h < ar) { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y0 -= (nh - h) / 2; h = nh; }
  const f = w / 600, [ax, ay] = pa, [bx, by] = pb, mx = (ax + bx) / 2, my = (ay + by) / 2, c = .18;
  const lab = (x, y, t, other) => `<text x="${x}" y="${y + (y < other ? -14 : 26) * f}" text-anchor="middle" font-size="${17 * f}">${esc(t)}</text>`;
  return `<svg class="mm" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" role="img" aria-label="${esc(alt)}"><image href="/assets/basemap.svg" width="1000" height="860"/>
<path d="M${ax} ${ay}Q${mx - (by - ay) * c} ${my + (bx - ax) * c} ${bx} ${by}" fill="none" stroke="${k === 'tr' ? '#5ee08f' : '#ffe05c'}" stroke-width="${4 * f}" stroke-linecap="round"/>
<circle cx="${ax}" cy="${ay}" r="${7 * f}" fill="${k === 'tr' ? '#17a34a' : k === 'gr' ? '#0b3c75' : '#e0357f'}" stroke="#fff" stroke-width="${2.5 * f}"/><circle cx="${bx}" cy="${by}" r="${7 * f}" fill="#e0357f" stroke="#fff" stroke-width="${2.5 * f}"/>
<g class="mml">${lab(ax, ay, la, by)}${lab(bx, by, lb, ay)}</g></svg>`;
}
export function basemap(geo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 860"><rect width="1000" height="860" fill="#1e62b5"/>${Object.entries(geo.out).map(([k, d]) => `<path d="${d}" fill="${k === 'Greece' ? '#fbf7ef' : '#e9dfcd'}" stroke="#0b3c75" stroke-width=".6"/>`).join('')}</svg>`;
}

// Çok duraklı rota haritası
function tripMap(pts, labels, kinds, legk, alt) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  const pad = Math.max(45, Math.max(w, h) * .22); x0 -= pad; y0 -= pad; w += 2 * pad; h += 2 * pad;
  const ar = 600 / 420; if (w / h < ar) { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y0 -= (nh - h) / 2; h = nh; }
  const f = w / 600, seen = new Map();
  const segs = pts.slice(1).map((b, k) => { const a = pts[k]; if (a[0] === b[0] && a[1] === b[1]) return ''; const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, c = .16 * (k % 2 ? -1 : 1);
    return `<path d="M${a[0]} ${a[1]}Q${mx - (b[1] - a[1]) * c} ${my + (b[0] - a[0]) * c} ${b[0]} ${b[1]}" fill="none" stroke="${legk[k] === 'tr' ? '#5ee08f' : '#ffe05c'}" stroke-width="${3.5 * f}" stroke-linecap="round"/>`; }).join('');
  let num = 0; const dots = pts.map((p, k) => { const key = p.join(); if (seen.has(key)) return ''; seen.set(key, ++num);
    const col = kinds[k] === 'tr' ? '#17a34a' : kinds[k] === 'gr' ? '#0b3c75' : '#e0357f';
    return `<circle cx="${p[0]}" cy="${p[1]}" r="${10 * f}" fill="${col}" stroke="#fff" stroke-width="${2.5 * f}"/><text x="${p[0]}" y="${p[1] + 4 * f}" text-anchor="middle" font-size="${11 * f}" class="mmn">${num}</text><text x="${p[0] + 14 * f}" y="${p[1] + 5 * f}" font-size="${15 * f}">${esc(labels[k])}</text>`; }).join('');
  return `<svg class="mm" viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" role="img" aria-label="${esc(alt)}"><image href="/assets/basemap.svg" width="1000" height="860"/>${segs}<g class="mml">${dots}</g></svg>`;
}
// Ana sayfadaki öneriler şeridi
export function ideasTeaser(S, ctx) {
  const { T, LP } = ctx, IL = ctx.ideas.lang[ctx.L], P = LP.prefix;
  const byId = Object.fromEntries(S.D.map(a => [a[0], { id: a[0], ad: a[1], gr: a[2], g: a[3], sig: a[4], c: a[6] }]));
  const nm = id => byId[id] ? byId[id].ad : S.TP[id] ? S.TP[id][0] : S.HB[id][0];
  return `<section class="band ideas" id="oneriler"><div class="exin"><div class="ih"><h2>${esc(IL.homeH)}</h2><p>${esc(IL.homeIntro)} <a href="${P}/${LP.ideas}/">${esc(IL.allIdeas)}</a></p></div><div class="tgrid">${ctx.ideas.trips.map(t => `<a class="tcard" href="${P}/${LP.ideas}/${t.id}/">${S.postcard(byId[t.hero], true)}<span class="tc-in"><small>${esc(IL.daysFmt.replace('{n}', t.days))} · ${esc(short(nm(t.stops[0])))}</small><b>${esc(IL.trips[t.id].t)}</b></span></a>`).join('')}</div></div></section>`;
}
