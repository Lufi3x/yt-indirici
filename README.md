# YT İndirici

YouTube'dan MP3 / MP4 1080p / 4K indiren Chrome eklentisi. Dosyalar ~/Downloads'a gider. Python/sunucu yok: Chrome yardımcıyı kendisi başlatır.

1. `./kur.sh` (bir kere; yt-dlp tek dosya sürümünü indirir, Chrome'a tanıtır). ffmpeg gerekli: `brew install ffmpeg`
2. chrome://extensions → Geliştirici modu → "Paketlenmemiş öğe yükle" → `extension/`
3. YouTube videosunda ikona bas, format seç.

YouTube bozarsa: `bin/yt-dlp -U`
