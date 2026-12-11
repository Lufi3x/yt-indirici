# YT İndirici

YouTube'dan MP3 / MP4 1080p / 4K indiren Chrome eklentisi. İndirmeyi yerelde yt-dlp yapar, dosyalar ~/Downloads'a gider.

1. `brew install yt-dlp ffmpeg`
2. `python3 server.py` (açık kalsın)
3. Chrome → chrome://extensions → Geliştirici modu → "Paketlenmemiş öğe yükle" → `extension/` klasörü
4. YouTube videosunda eklenti ikonuna bas, formatı seç.

YouTube bozarsa: `brew upgrade yt-dlp`.
