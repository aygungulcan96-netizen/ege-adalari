#!/usr/bin/env python3
"""YouTube yetkisi (cihaz akışı) ve anahtar denetimi.
auth : Google'dan kısa kod alır, günlüğe yazar, Can google.com/device'ta izin verene kadar bekler,
       yenileme anahtarını youtube/.token.enc içine (YT_CLIENT_SECRET ile şifreli) kaydeder.
check: kayıtlı anahtarla erişim anahtarı alınabildiğini doğrular.
Gizli bilgiler günlüğe yazılmaz."""
import json, os, subprocess, sys, time, urllib.parse, urllib.request

CID = os.environ['YT_CLIENT_ID']; CSEC = os.environ['YT_CLIENT_SECRET']
SCOPE = 'https://www.googleapis.com/auth/youtube.upload'
TOKEN_FILE = 'youtube/.token.enc'

def post(url, params):
    req = urllib.request.Request(url, data=urllib.parse.urlencode(params).encode())
    try:
        with urllib.request.urlopen(req, timeout=30) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        return json.loads(e.read() or b'{}')

def openssl(args, data):
    p = subprocess.run(['openssl','enc','-aes-256-cbc','-pbkdf2','-iter','200000','-a','-A',*args,'-pass','env:YT_CLIENT_SECRET'],
                       input=data, capture_output=True)
    if p.returncode: raise SystemExit('openssl hatası')
    return p.stdout

def summary(text):
    print(text)
    f = os.environ.get('GITHUB_STEP_SUMMARY')
    if f: open(f,'a').write(text+'\n')

def access_token():
    rt = openssl(['-d'], open(TOKEN_FILE,'rb').read()).decode().strip()
    r = post('https://oauth2.googleapis.com/token', {'client_id':CID,'client_secret':CSEC,'refresh_token':rt,'grant_type':'refresh_token'})
    if 'access_token' not in r: raise SystemExit('Anahtar yenilenemedi: ' + r.get('error','?'))
    return r['access_token']

def auth():
    d = post('https://oauth2.googleapis.com/device/code', {'client_id':CID,'scope':SCOPE})
    if 'user_code' not in d: raise SystemExit('Kod alınamadı: ' + json.dumps(d))
    summary(f"## YouTube izni\nTelefonda **{d['verification_url']}** adresini aç ve şu kodu gir: **{d['user_code']}**\n(Kod {d['expires_in']//60} dakika geçerli.)")
    sys.stdout.flush()
    # çalışma sürerken günlük okunamadığı için kodu kısa süreliğine depoya yaz (yalnızca kullanıcı kodu; gizli değil, 30 dk'da geçersiz)
    os.makedirs('youtube', exist_ok=True)
    open('youtube/kod.txt','w').write(f"{d['verification_url']} {d['user_code']}\n")
    subprocess.run("git add youtube/kod.txt && git -c user.name=ege-youtube -c user.email=actions@users.noreply.github.com commit -qm 'YouTube: geçici izin kodu' && git push -q", shell=True)
    iv = d.get('interval',5); end = time.time() + min(d['expires_in'], 1500)
    while time.time() < end:
        time.sleep(iv)
        r = post('https://oauth2.googleapis.com/token', {'client_id':CID,'client_secret':CSEC,'device_code':d['device_code'],
                 'grant_type':'urn:ietf:params:oauth:grant-type:device_code'})
        if 'refresh_token' in r:
            os.makedirs('youtube', exist_ok=True)
            open(TOKEN_FILE,'wb').write(openssl([], r['refresh_token'].encode()))
            if os.path.exists('youtube/kod.txt'): os.remove('youtube/kod.txt')
            summary('İzin alındı, anahtar kaydedildi.'); return
        e = r.get('error')
        if e == 'slow_down': iv += 5
        elif e != 'authorization_pending': raise SystemExit('İzin verilmedi: ' + str(e))
    raise SystemExit('Süre doldu, izin verilmedi.')

def check():
    access_token(); summary('YouTube anahtarı çalışıyor.')

if __name__ == '__main__':
    {'auth':auth,'check':check}[sys.argv[1] if len(sys.argv)>1 else 'check']()
