#!/usr/bin/env python3
"""Ege'nin Adaları: kendi kısa videolarımızı kendi YouTube kanalımıza (@egeninadalari) yükler.
Kullanım: upload.py <video.mp4> <başlık> <açıklama> [yayın zamanı ISO8601, ör. 2027-01-10T06:30:00Z]
Yayın zamanı verilirse video özel yüklenir ve YouTube o saatte herkese açar (status.publishAt).
Yalnızca videos.insert (youtube.upload izni) kullanılır; başka YouTube verisi okunmaz ya da saklanmaz."""
import json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(__file__))
from auth import access_token

def upload(path, title, desc, publish_at=None):
    status = {'privacyStatus': 'private' if publish_at else 'public', 'selfDeclaredMadeForKids': False}
    if publish_at: status['publishAt'] = publish_at
    meta = {'snippet': {'title': title[:100], 'description': desc[:5000], 'categoryId': '19',  # Travel & Events
                        'defaultLanguage': 'tr', 'tags': ['Yunan adaları', 'feribot', 'Ege']},
            'status': status}
    tok = access_token(); size = os.path.getsize(path)
    req = urllib.request.Request(
        'https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status',
        data=json.dumps(meta).encode(), method='POST',
        headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'application/json; charset=UTF-8',
                 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)})
    loc = urllib.request.urlopen(req, timeout=60).headers['Location']
    put = urllib.request.Request(loc, data=open(path, 'rb').read(), method='PUT',
                                 headers={'Authorization': 'Bearer ' + tok, 'Content-Type': 'video/mp4'})
    with urllib.request.urlopen(put, timeout=600) as r:
        v = json.load(r)
    print('Yüklendi:', 'https://youtube.com/shorts/' + v['id'], v['status'].get('privacyStatus'))
    return v['id']

if __name__ == '__main__':
    upload(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
