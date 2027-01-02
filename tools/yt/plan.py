#!/usr/bin/env python3
"""Instagram planındaki onaylı bir Reels'i, paylaşım saatinde YouTube kanalına herkese açık Shorts olarak yükler.
Kullanım: plan.py <plan dosyası> <tarih YYYY-AA-GG> <saat SS:DD>  (saat İstanbul saati)
Yalnızca onay:true kayıtlar yüklenir. Sonuç youtube/yuklenen.json dosyasına yazılır; aynı kayıt iki kez yüklenmez."""
import json, os, re, sys, time, urllib.request
from datetime import datetime, timedelta, timezone
sys.path.insert(0, os.path.dirname(__file__))
from auth import summary
from upload import upload

plan, date, hm = sys.argv[1:4]
item = next((i for i in json.load(open(plan))['items'] if i.get('date') == date and i.get('time') == hm), None)
if not item: raise SystemExit('Kayıt bulunamadı.')
if item.get('onay') is not True: raise SystemExit('Kayıt onaylı değil, yüklenmedi.')
if item.get('type') != 'reel' or not item.get('video_url'): raise SystemExit('Kayıt bir Reels değil.')

LOG = 'youtube/yuklenen.json'
log = json.load(open(LOG)) if os.path.exists(LOG) else []
key = f'{plan}|{date}|{hm}'
if any(l['key'] == key for l in log): raise SystemExit('Bu kayıt zaten yüklenmiş.')

# İstanbul saati (UTC+3); Instagram paylaşımından birkaç dakika sonra
when = datetime.fromisoformat(f'{date}T{hm}:00').replace(tzinfo=timezone(timedelta(hours=3))) + timedelta(minutes=6)
wait = (when - datetime.now(timezone.utc)).total_seconds()
if wait > 5.5 * 3600: raise SystemExit('Paylaşım saati çok uzak (en fazla 5,5 saat beklenir).')
if wait < -6 * 3600: raise SystemExit('Paylaşım saati 6 saatten fazla geçmiş, yüklenmedi.')
if wait > 0:
    print(f'{int(wait // 60)} dakika bekleniyor…', flush=True); time.sleep(wait)

cap = item['caption'].strip()
first = re.split(r'(?<=[?!])\s|[:.]\s|\n', cap, maxsplit=1)[0].strip()
title = (first if len(first) <= 88 else first[:85].rsplit(' ', 1)[0] + '…') + ' #Shorts'
path = '/tmp/video.mp4'
urllib.request.urlretrieve(item['video_url'], path)
vid = upload(path, title, cap)
log.append({'key': key, 'id': vid, 'url': f'https://youtube.com/shorts/{vid}', 'title': title,
            'at': datetime.now(timezone.utc).isoformat(timespec='seconds')})
os.makedirs('youtube', exist_ok=True)
json.dump(log, open(LOG, 'w'), ensure_ascii=False, indent=1)
summary(f'Yüklendi: https://youtube.com/shorts/{vid} · {title}')
