#!/usr/bin/env python3
"""Google Cloud Text-to-Speech ile anlatım sesi üretir.
Kullanım: tts.py <script.json> <çıkış klasörü> <ses adı,ses adı,...> [sahne kimlikleri virgüllü]
Anahtar: GCP_TTS_KEY ortam değişkeni (GitHub gizlisi). Anahtar günlüğe yazılmaz."""
import base64,json,os,sys,urllib.request
KEY=os.environ['GCP_TTS_KEY']
script,out,voices=sys.argv[1],sys.argv[2],sys.argv[3].split(',')
only=set(sys.argv[4].split(',')) if len(sys.argv)>4 and sys.argv[4] else None
S=json.load(open(script))['scenes']
for v in voices:
    d=os.path.join(out,v);os.makedirs(d,exist_ok=True)
    for s in S:
        if only and s['id'] not in only: continue
        body={'input':{'text':s['say']},'voice':{'languageCode':'tr-TR','name':v},'audioConfig':{'audioEncoding':'LINEAR16','sampleRateHertz':24000}}
        req=urllib.request.Request('https://texttospeech.googleapis.com/v1/text:synthesize',data=json.dumps(body).encode(),
            headers={'Content-Type':'application/json','X-Goog-Api-Key':KEY})
        try:
            with urllib.request.urlopen(req,timeout=120) as r: a=json.load(r)['audioContent']
        except urllib.error.HTTPError as e:
            raise SystemExit(f'{v} {s["id"]}: HTTP {e.code} {e.read()[:300]!r}')
        open(os.path.join(d,s['id']+'.wav'),'wb').write(base64.b64decode(a))
        print('ok',v,s['id'],flush=True)
