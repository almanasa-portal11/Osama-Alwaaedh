#!/usr/bin/env bash
# الاستخدام: ./scripts/download_audio.sh <رابط فيديو أو قائمة تشغيل> <quran|anasheed|poems>
# يحتاج: pip install yt-dlp  و  ffmpeg
# استخدمه فقط للمقاطع التي لديك إذن بإعادة استخدامها.
set -e
URL="$1"; CAT="$2"
[ -z "$URL" ] || [ -z "$CAT" ] && { echo "usage: $0 <url> <quran|anasheed|poems>"; exit 1; }
yt-dlp -x --audio-format mp3 --audio-quality 0 -o "audio/$CAT/%(title)s.%(ext)s" "$URL"
python3 scripts/make_tracks.py
