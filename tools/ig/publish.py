#!/usr/bin/env python3
"""Ege'nin Adaları — Instagram paylaşımı (Instagram API, Instagram ile giriş).

instagram/plan-*.json içindeki onay:true kayıtlardan saati gelenleri paylaşır,
yayınlandığını doğrular ve plan dosyasını günceller.

Ortam: IG_TOKEN (erişim anahtarı). Komutlar:
  publish.py check     -> anahtarı ve hesabı doğrular, hiçbir şey paylaşmaz
  publish.py run       -> saati gelen kayıtları paylaşır
  publish.py refresh   -> uzun ömürlü anahtarı yeniler
"""
import json, os, sys, time, glob, subprocess, urllib.request, urllib.parse, urllib.error
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

API = 'https://graph.instagram.com/v22.0'      # Instagram ile giriş anahtarı (IG...)
FB_API = 'https://graph.facebook.com/v22.0'    # sistem kullanıcısı anahtarı (EAA..., süresiz)
IG_USER_ID = '17841450570933833'               # @egeninadalari
TZ = ZoneInfo('Europe/Istanbul')
EXPECTED_USERNAME = 'egeninadalari'
WINDOW_H = 6          # saati 6 saatten fazla geçmiş kayıt paylaşılmaz (GitHub zamanlaması gecikebiliyor)
TOKEN_FILE = 'instagram/.token.enc'


def log(*a):
    print(*a, flush=True)


def http(method, path, params=None, base=None):
    params = dict(params or {})
    params['access_token'] = TOKEN
    url = path if path.startswith('http') else f'{base or API}/{path}'
    data = None
    if method == 'GET':
        url += '?' + urllib.parse.urlencode(params)
    else:
        data = urllib.parse.urlencode(params).encode()
    req = urllib.request.Request(url, data=data, method=method)
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        body = e.read().decode(errors='replace')
        raise RuntimeError(f'{method} {path} -> {e.code}: {body[:500]}')


# --- anahtar: ilk anahtar IG_TOKEN gizlisinde; yenilenen anahtar repo'da şifreli durur
def openssl(args, data):
    p = subprocess.run(['openssl', 'enc', '-aes-256-cbc', '-pbkdf2', '-iter', '200000', '-a', '-A', *args,
                        '-pass', 'env:IG_TOKEN'], input=data, capture_output=True)
    if p.returncode:
        raise RuntimeError('openssl: ' + p.stderr.decode())
    return p.stdout


def load_token():
    seed = os.environ.get('IG_TOKEN', '').strip()
    if not seed:
        log('IG_TOKEN gizlisi henüz tanımlı değil; bir şey yapılmadı.')
        sys.exit(0)
    if os.path.exists(TOKEN_FILE):
        try:
            return openssl(['-d'], open(TOKEN_FILE, 'rb').read()).decode().strip()
        except Exception as e:
            log('Şifreli anahtar okunamadı, IG_TOKEN kullanılıyor:', e)
    return seed


def save_token(tok):
    open(TOKEN_FILE, 'wb').write(openssl([], tok.encode()))


TOKEN = None


def is_fb_token():
    return TOKEN.startswith('EAA')


def me():
    global API
    if is_fb_token():
        API = FB_API
        d = http('GET', IG_USER_ID, {'fields': 'id,username'})
        uid = d.get('id')
    else:
        d = http('GET', 'me', {'fields': 'user_id,username'})
        uid = d.get('user_id')
    if d.get('username') != EXPECTED_USERNAME:
        sys.exit(f"Anahtar yanlış hesaba ait: {d.get('username')} (beklenen {EXPECTED_USERNAME})")
    return uid


def wait_ready(cid, kind):
    for i in range(60):  # en fazla ~10 dk
        st = http('GET', cid, {'fields': 'status_code,status'})
        code = st.get('status_code')
        if code == 'FINISHED':
            return
        if code in ('ERROR', 'EXPIRED'):
            raise RuntimeError(f'{kind} hazırlanamadı: {st}')
        time.sleep(10)
    raise RuntimeError(f'{kind} zaman aşımı')


def container(uid, **p):
    return http('POST', f'{uid}/media', p)['id']


def publish(uid, cid):
    mid = http('POST', f'{uid}/media_publish', {'creation_id': cid})['id']
    info = http('GET', mid, {'fields': 'id,permalink,timestamp'})  # yayınlandığını doğrula
    return mid, info.get('permalink', '')


def post_feed(uid, it):
    if it['type'] == 'reel':
        p = dict(media_type='REELS', video_url=it['video_url'], caption=it['caption'], share_to_feed='true')
        if it.get('thumb_offset') is not None:
            p['thumb_offset'] = str(it['thumb_offset'])
        cid = container(uid, **p)
        wait_ready(cid, 'Reels')
    elif it['type'] == 'carousel':
        kids = [container(uid, image_url=u, is_carousel_item='true') for u in it['image_urls']]
        for k in kids:
            wait_ready(k, 'karusel karesi')
        cid = container(uid, media_type='CAROUSEL', children=','.join(kids), caption=it['caption'])
        wait_ready(cid, 'karusel')
    elif it['type'] == 'image':
        cid = container(uid, image_url=it['image_url'], caption=it['caption'])
        wait_ready(cid, 'görsel')
    else:
        raise RuntimeError('bilinmeyen tür ' + it['type'])
    return publish(uid, cid)


def post_story(uid, st):
    if st.get('video_url'):
        cid = container(uid, media_type='STORIES', video_url=st['video_url'])
    else:
        cid = container(uid, media_type='STORIES', image_url=st['image_url'])
    wait_ready(cid, 'hikâye')
    return publish(uid, cid)


def url_ok(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, method='HEAD'), timeout=30) as r:
            return r.status == 200
    except Exception:
        return False


def write_plan(path, d):
    with open(path, 'w') as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write('\n')


def run():
    uid = me()
    now = datetime.now(TZ)
    report = []
    for path in sorted(glob.glob('instagram/plan-*.json')):
        d = json.load(open(path))
        changed = False
        for it in d['items']:
            if not it.get('onay'):
                continue
            when = datetime.fromisoformat(f"{it['date']}T{it['time']}").replace(tzinfo=TZ)
            if when > now or (it.get('paylasildi') and it.get('hikaye_paylasildi', True)):
                continue
            label = f"{it['date']} {it['time']}"
            if now - when > timedelta(hours=WINDOW_H):
                if not it.get('gecikti_bildirildi'):
                    report.append(f'ATLANDI (saati {WINDOW_H} saatten fazla geçti): {label}')
                    it['gecikti_bildirildi'] = True
                    changed = True
                continue
            urls = [it.get('video_url'), it.get('image_url'), *(it.get('image_urls') or []),
                    *(v for v in (it.get('story') or {}).values())]
            bad = [u for u in urls if u and not url_ok(u)]
            if bad:
                report.append(f'HATA {label}: medya açılmıyor {bad}')
                continue
            try:
                if not it.get('paylasildi'):
                    mid, link = post_feed(uid, it)
                    it.update(paylasildi=True, media_id=mid, permalink=link, kanal='instagram-api')
                    it.pop('hata', None)
                    changed = True
                    write_plan(path, d)
                    report.append(f'PAYLAŞILDI {label}: {link}')
                if it.get('story') and not it.get('hikaye_paylasildi'):
                    sid, _ = post_story(uid, it['story'])
                    it.update(hikaye_paylasildi=True, hikaye_media_id=sid)
                    changed = True
                    write_plan(path, d)
                    report.append(f'HİKÂYE PAYLAŞILDI {label}')
            except Exception as e:
                it['hata'] = str(e)[:300]
                changed = True
                report.append(f'HATA {label}: {e}')
        if changed:
            write_plan(path, d)
    for r in report:
        log(r)
    if any(r.startswith(('HATA', 'ATLANDI')) for r in report):
        sys.exit(1)  # iş başarısız görünür, GitHub e-postayla bildirir


def refresh():
    if is_fb_token():
        log('Sistem kullanıcısı anahtarı süresiz; yenileme gerekmiyor.')
        return
    d = http('GET', 'https://graph.instagram.com/refresh_access_token', {'grant_type': 'ig_refresh_token'})
    save_token(d['access_token'])
    log('Anahtar yenilendi, geçerlilik (sn):', d.get('expires_in'))


if __name__ == '__main__':
    TOKEN = load_token()
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if cmd == 'check':
        log('Hesap doğrulandı, kullanıcı kimliği:', me())
    elif cmd == 'run':
        run()
    elif cmd == 'refresh':
        refresh()
