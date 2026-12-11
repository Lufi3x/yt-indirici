# YT İndirici

YouTube videolarını **MP3**, **MP4 1080p** ve **4K** olarak indiren Chrome eklentisi. Hiçbir program kurmanız gerekmez: indirme, ses+görüntü birleştirme ve MP3 dönüştürme tamamen eklentinin içinde (gömülü ffmpeg.wasm) yapılır.

*Chrome extension that downloads YouTube videos as MP3, MP4 1080p or 4K. No installs: downloading, muxing and MP3 encoding all run inside the extension (bundled ffmpeg.wasm).*

## Kurulum

1. [Releases](../../releases/latest) sayfasından `yt-indirici.zip` dosyasını indirip bir klasöre açın.
2. Chrome'da `chrome://extensions` adresine gidin, sağ üstten **Geliştirici modu**'nu açın.
3. **Paketlenmemiş öğe yükle** deyip açtığınız klasörü seçin.
4. YouTube'da bir videonun üstüne gelin; sağ üstteki indirme düğmesinden format seçin. Dosya İndirilenler klasörüne gelir.

## Install

1. Download `yt-indirici.zip` from [Releases](../../releases/latest) and unzip it.
2. Open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the unzipped folder.
4. Hover over a YouTube video, use the download button at the top right. Files go to your Downloads folder.

## Notlar / Notes

- Chrome Web Store'da yoktur; Google YouTube indiricilerine izin vermez. *Not on the Chrome Web Store (not allowed there).*
- Çok uzun 4K videolarda tarayıcı belleği yetmeyebilir. *Very long 4K videos may exceed browser memory.*
- "Çocuklar için" işaretli videolar inmez. *"Made for kids" videos are not supported.*
- Sadece hakkınız olan içerikleri indirin; YouTube kullanım şartlarına uymak kullanıcının sorumluluğundadır. *Only download content you have the right to; complying with YouTube's Terms is your responsibility.*

## Lisans / License

GPL-3.0. Eklenti [ffmpeg.wasm](https://github.com/ffmpegwasm/ffmpeg.wasm) içerir (@ffmpeg/core GPL-2.0-or-later, @ffmpeg/ffmpeg MIT), [FFmpeg](https://ffmpeg.org) tabanlıdır. Bu yazılım FFmpeg projesi tarafından onaylanmamıştır.

*Bundles ffmpeg.wasm (@ffmpeg/core GPL-2.0-or-later, @ffmpeg/ffmpeg MIT), based on FFmpeg. Not endorsed by the FFmpeg project.*
