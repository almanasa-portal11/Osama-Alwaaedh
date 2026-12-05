# يبني tracks.json تلقائياً من ملفات mp3 داخل مجلد audio/
import json, os
out = []
for cat in ('quran', 'anasheed', 'poems'):
    d = f'audio/{cat}'
    if os.path.isdir(d):
        for f in sorted(os.listdir(d)):
            if f.endswith('.mp3'):
                out.append({'cat': cat, 'title': os.path.splitext(f)[0], 'src': f'{d}/{f}'})
json.dump(out, open('tracks.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(out), 'tracks')
