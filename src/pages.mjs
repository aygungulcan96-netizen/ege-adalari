// Ada sayfaları, adalar dizini, yasal sayfalar, sitemap ve robots üretir.
import fs from 'fs';

export const SITE = 'https://ege-adalari.netlify.app'; // alan adı alınınca burası değişecek
const UPDATED = '5 Aralık 2026';
// Türkçe ekler: ünlü uyumu ve ünsüz benzeşmesi
const lastV = s => { const m = s.toLocaleLowerCase('tr').match(/[aıoueiöü](?=[^aıoueiöü]*$)/); return m ? m[0] : 'a'; };
const front = s => 'eiöü'.includes(lastV(s));
const endsV = s => /[aıoueiöü]$/i.test(s.toLocaleLowerCase('tr'));
const hard = s => /[fstkçşhp]$/.test(s.toLocaleLowerCase('tr'));
export const loc = s => s + "'" + (hard(s) ? 't' : 'd') + (front(s) ? 'e' : 'a');
export const dat = s => s + "'" + (endsV(s) ? 'y' : '') + (front(s) ? 'e' : 'a');


export function pages(S, adj, out) {
  const { GR, D, R, HB, HE, MAJOR, TP, TRR, postcard, esc } = S;
  const isl = D.map(a => ({ id: a[0], ad: a[1], gr: a[2], g: a[3], sig: a[4], c: a[6], sum: a[7], yap: a[8], ye: a[9], lez: a[10], plaj: a[11], zaman: a[12], ul: a[13] }));
  const byId = Object.fromEntries(isl.map(i => [i.id, i]));
  const XR = adj.filter(([a, b]) => byId[a] && byId[b] && !R.some(r => (r[0] === a && r[1] === b) || (r[0] === b && r[1] === a)));
  const direct = id => R.filter(r => r[0] === id || r[1] === id).map(r => [r[0] === id ? r[1] : r[0], r]);
  const extra = id => XR.filter(r => r[0] === id || r[1] === id).map(r => [r[0] === id ? r[1] : r[0], r[2]]);
  const hubs = id => {
    const seen = new Set(), o = [];
    for (const e of HE) if (e[0] === id && e[2] === 'feribot' && !seen.has(e[1])) { seen.add(e[1]); o.push([e[1], e[3]]); }
    for (const [a, b, s] of adj) { const h = HB[a] ? a : HB[b] ? b : null, i = h === a ? b : a; if (h && i === id && !seen.has(h)) { seen.add(h); o.push([h, HB[h][0] + ' limanından doğrudan feribot', s]); } }
    return o;
  };
  const trOf = id => TRR.filter(t => t[1] === id);
  const write = (p, html) => { fs.mkdirSync(out + p, { recursive: true }); fs.writeFileSync(out + p + 'index.html', html); };
  const urls = [['/', '1.0']];

  fs.mkdirSync(out + 'assets', { recursive: true });
  fs.writeFileSync(out + 'assets/site.css', CSS);

  // Ada sayfaları
  for (const i of isl) {
    const same = isl.filter(x => x.g === i.g && x.id !== i.id);
    const tr = trOf(i.id), dr = direct(i.id), ex = extra(i.id), hb = hubs(i.id);
    const title = `${i.ad} gezi rehberi: ne yapılır, nerede yenir, nasıl gidilir`;
    const desc = (i.sum.length > 150 ? i.sum.slice(0, 147).replace(/\s\S*$/, '') + '…' : i.sum);
    const ld = { '@context': 'https://schema.org', '@type': 'TouristDestination', name: i.ad, alternateName: i.gr.split(' · '), description: i.sum, url: `${SITE}/${i.id}/`, containedInPlace: { '@type': 'Country', name: 'Yunanistan' }, touristType: ['Kültür', 'Plaj', 'Yeme-içme'] };
    const body = `
<nav class="crumb band" aria-label="Konum"><a href="/">Ana sayfa</a> › <a href="/adalar/#${i.g}">${esc(GR[i.g])} adaları</a> › <span>${esc(i.ad)}</span></nav>
<section class="hero band"><div class="wrap hero-in">
  <div class="hero-t">
    <p class="kick">${esc(GR[i.g])} adaları</p>
    <h1>${esc(i.ad)}</h1>
    <p class="alt">${esc(i.gr)}</p>
    <p class="lead">${esc(i.sum)}</p>
    <div class="facts"><div><b>En iyi zaman</b>${esc(i.zaman)}</div><div><b>Nasıl gidilir</b>${esc(i.ul)}</div></div>
    <p><a class="btn" href="/#${i.id}">Haritada gör ve rota planla</a></p>
  </div>
  <div class="hero-p">${postcard(i)}</div>
</div></section>
<div class="band"><div class="wrap cols">
<article class="main">
  <section><h2>${esc(loc(i.ad))} neler yapılır</h2><ul class="cards">${i.yap.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul></section>
  <section><h2>Nerede yenir</h2><ul class="cards">${i.ye.map(([t, d]) => `<li><b>${esc(t)}</b>${esc(d)}</li>`).join('')}</ul><p class="tiny">Mekânlar sezona göre açılıp kapanabilir; gitmeden kontrol edin.</p></section>
  <section><h2>Mutlaka tadın</h2><p class="chips">${i.lez.map(x => `<span>${esc(x)}</span>`).join('')}</p></section>
  <section><h2>Plajlar</h2><p class="chips">${i.plaj.map(x => `<span>${esc(x)}</span>`).join('')}</p></section>
  ${tr.length ? `<section><h2>Türkiye'den ${esc(dat(i.ad))} ulaşım</h2><ul class="cards tr">${tr.map(t => `<li><b>${esc(TP[t[0]][0])} → ${esc(i.ad)}</b>${[t[2], t[3], t[4]].filter(Boolean).map(esc).join(' · ')}<br><a href="${t[5]}" rel="noopener" target="_blank">Sefer bilgisi</a></li>`).join('')}</ul><p class="tiny">Türk vatandaşları için kapıda vize uygulaması dönemseldir; pasaport ve vize koşullarını gitmeden kontrol edin.</p></section>` : ''}
  <section><h2>Diğer adalara feribot</h2>
    ${dr.length ? `<ul class="cards">${dr.map(([o, r]) => `<li><b>${esc(i.ad)} → <a href="/${o}/">${esc(byId[o].ad)}</a></b>${esc(r[2])} · ${esc(r[3])} · ${esc(r[4])}<br><a href="https://www.gtp.gr/ferries/${r[5]}" rel="noopener" target="_blank">Tarifeyi gör</a></li>`).join('')}</ul>` : ''}
    ${ex.length ? `<p><b>Ayrıca doğrudan hat olan adalar:</b> ${ex.map(([o]) => `<a href="/${o}/">${esc(byId[o].ad)}</a>`).join(', ')}.</p>` : ''}
    ${hb.length ? `<p><b>Anakaradan:</b> ${hb.map(([h, n]) => esc(n)).join('; ')}.</p>` : ''}
    <p class="tiny">"Doğrudan" aktarmasız demektir; gemi yolda başka limanlara uğrayabilir. Tarifeler Greek Travel Pages (gtp.gr) verisidir, sezona göre değişir.</p>
  </section>
</article>
<aside class="side">
  <h2>${esc(GR[i.g])} adalarından diğerleri</h2>
  <ul class="isle-list">${same.map(x => `<li><a href="/${x.id}/">${esc(x.ad)}</a></li>`).join('')}</ul>
  <p><a href="/adalar/">Tüm adalar →</a></p>
</aside>
</div></div>`;
    write(`${i.id}/`, shell({ title, desc, path: `/${i.id}/`, body, ld, esc }));
    urls.push([`/${i.id}/`, MAJOR.has(i.id) ? '0.9' : '0.8']);
  }

  // Adalar dizini
  const dirBody = `
<section class="hero band"><div class="wrap"><h1>Bütün adalar</h1><p class="lead">Kiklad ve Onikiada'nın bütün adaları ile Girit, İyon, Kuzey Ege, Sarónik ve Sporad'ın en çok gidilen adaları. Her adanın sayfasında yapılacaklar, yeme-içme, plajlar ve feribot bağlantıları var.</p></div></section>
<div class="band"><div class="wrap">${Object.entries(GR).map(([g, n]) => { const l = isl.filter(i => i.g === g); return `<section id="${g}"><h2>${esc(n)} adaları <small>${l.length}</small></h2><ul class="dir">${l.map(i => `<li><a href="/${i.id}/"><b>${esc(i.ad)}</b><span>${esc(i.sum)}</span></a></li>`).join('')}</ul></section>`; }).join('')}</div></div>`;
  write('adalar/', shell({ title: 'Bütün Yunan adaları: Kiklad, Onikiada ve diğerleri', desc: 'Ege\'nin 50 Yunan adası tek listede: her ada için ne yapılır, nerede yenir, plajlar ve feribotla ulaşım.', path: '/adalar/', body: dirBody, esc }));
  urls.push(['/adalar/', '0.9']);

  // Yasal ve bilgi sayfaları
  const text = (h, inner) => `<section class="hero band"><div class="wrap"><h1>${h}</h1></div></section><div class="band"><div class="wrap prose">${inner}</div></div>`;
  write('hakkinda/', shell({ title: 'Hakkında', desc: 'Ege\'nin Adaları nedir, bilgiler nereden geliyor ve nasıl güncelleniyor.', path: '/hakkinda/', esc, body: text('Hakkında', `
<p>Ege'nin Adaları, Türkiye'den Yunan adalarına gitmek isteyenler için hazırlanmış bağımsız bir gezi rehberidir. Kiklad ve Onikiada'nın bütün adaları ile en çok gidilen diğer adaları tek haritada toplar; her ada için ne yapılacağını, nerede yemek yeneceğini, hangi plajlara gidileceğini ve oraya nasıl ulaşılacağını anlatır.</p>
<h2>Bilgiler nereden geliyor?</h2>
<p>Adalar arası feribot hatları Greek Travel Pages (gtp.gr) tarifelerinden, Türkiye limanlarından kalkan seferler ise feribot şirketlerinin ve bilet sitelerinin yayımladığı bilgilerden derlenir. Her hattın yanında kaynağına giden bağlantı vardır. Harita verisi Natural Earth'ten alınmıştır.</p>
<p>Tarifeler, mekânlar ve vize uygulamaları değişebilir. Yolculuktan önce bilgileri resmî kaynaklardan kontrol etmenizi öneririz. Hatalı ya da eskimiş bir bilgi görürseniz <a href="/iletisim/">bize yazın</a>.</p>
<h2>Bağımsızlık</h2>
<p>Bu sitede ücretli içerik ya da sponsorlu sıralama yoktur. İleride sitede reklam ya da ortaklık (affiliate) bağlantıları yer alırsa, bunlar açıkça belirtilecek ve önerilerimizi etkilemeyecektir.</p>
<p class="tiny">Son güncelleme: ${UPDATED}</p>`) }));
  write('iletisim/', shell({ title: 'İletişim', desc: 'Ege\'nin Adaları ile iletişim: hata bildirimi, öneri ve iş birlikleri.', path: '/iletisim/', esc, body: text('İletişim', `
<p>Bir hata, eskimiş bir feribot bilgisi ya da eklenmesini istediğiniz bir ada veya mekân mı var? Bize yazın.</p>
<p class="contact"><b>E-posta:</b> <span class="blank">[iletişim e-postası eklenecek]</span></p>
<p>İş birliği ve reklam teklifleri için de aynı adresi kullanabilirsiniz.</p>`) }));
  write('gizlilik/', shell({ title: 'Gizlilik ve çerez politikası', desc: 'Ege\'nin Adaları hangi verileri işler, hangi çerezleri kullanır ve haklarınız nelerdir.', path: '/gizlilik/', esc, body: text('Gizlilik ve çerez politikası', `
<p class="tiny">Yürürlük tarihi: ${UPDATED}</p>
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
<p>Bu politika gerektiğinde güncellenir; güncel hâli her zaman bu sayfadadır.</p>`) }));
  urls.push(['/hakkinda/', '0.3'], ['/iletisim/', '0.3'], ['/gizlilik/', '0.2']);

  fs.writeFileSync(out + '404.html', shell({ title: 'Sayfa bulunamadı', desc: '', path: '/404', esc, noindex: true, body: text('Sayfa bulunamadı', `<p>Aradığınız sayfa yok ya da taşınmış. <a href="/">Haritaya dönün</a> veya <a href="/adalar/">bütün adalara</a> göz atın.</p>`) }));
  fs.writeFileSync(out + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, p]) => `<url><loc>${SITE}${u}</loc><lastmod>2026-12-05</lastmod><priority>${p}</priority></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(out + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  return urls.length;
}

function shell({ title, desc, path, body, ld, esc, noindex }) {
  return `<!DOCTYPE html>
<html lang="tr"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Ege'nin Adaları</title>
${desc ? `<meta name="description" content="${esc(desc)}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${SITE}${path}">`}
<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website"><meta property="og:url" content="${SITE}${path}">${desc ? `<meta property="og:description" content="${esc(desc)}">` : ''}
<meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="Ege'nin Adaları">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/site.css">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ''}
</head><body>
${NAV}
<main>${body}</main>
${FOOT}
</body></html>
`;
}

export const NAV = `<header class="nav"><div class="wrap nav-in"><a class="logo" href="/">Ege'nin adaları</a><nav aria-label="Ana menü"><a href="/">Harita</a><a href="/adalar/">Adalar</a><a href="/#rota">Rota planlayıcı</a><a href="/hakkinda/">Hakkında</a></nav></div></header>`;
export const FOOT = `<footer class="foot band"><div class="wrap foot-in"><div><b>Ege'nin adaları</b><br>Türkiye'den Yunan adalarına bağımsız gezi rehberi.</div><nav aria-label="Alt menü"><a href="/adalar/">Bütün adalar</a><a href="/hakkinda/">Hakkında</a><a href="/iletisim/">İletişim</a><a href="/gizlilik/">Gizlilik ve çerezler</a></nav><div class="tiny">Harita verisi: Natural Earth · Feribot verisi: gtp.gr ve feribot şirketleri</div></div></footer>`;

const CSS = `:root{color-scheme:light dark;--bg:light-dark(#fff,#0a1a30);--ink:light-dark(#10233d,#eef3fa);--soft:light-dark(#5a6b82,#9fb1c8);--sea:light-dark(#1e62b5,#0e3566);--pink:#e0357f;--card:light-dark(#f3f7fc,#112640);--line:light-dark(#dbe4ef,#20395a);--link:light-dark(#1e62b5,#8fc0ff)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.6 Manrope,system-ui,sans-serif;overflow-x:clip}
h1,h2{font-family:"DM Serif Display",Georgia,serif;font-weight:400;line-height:1.1;text-wrap:balance;margin:0 0 .4em}
h1{font-size:clamp(38px,6vw,56px)}h2{font-size:clamp(24px,3vw,30px);margin-top:1.4em}
a{color:var(--link)}
:focus-visible{outline:3px solid var(--pink);outline-offset:2px}
.wrap{max-width:1180px;margin:auto}
.band{padding:clamp(18px,3vw,36px) max(4vw,16px)}
.nav{background:var(--sea);color:#fff;padding:0 max(4vw,16px)}
.nav-in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 24px;min-height:60px}
.logo{font-family:"DM Serif Display",serif;font-size:24px;color:#fff;text-decoration:none}
.nav nav{display:flex;flex-wrap:wrap;gap:4px 18px}.nav nav a{color:#dbe8f8;text-decoration:none;font-weight:600;font-size:15px;padding:10px 0}.nav nav a:hover{color:#fff}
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
.cards.tr li{border-left-color:#e30a17}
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
