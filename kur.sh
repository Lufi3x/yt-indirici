#!/bin/zsh
# Bir kerelik kurulum: yt-dlp tek dosya sürümünü indirir, yardımcıyı Chrome'a tanıtır.
cd ${0:A:h}
mkdir -p bin
[[ -x bin/yt-dlp ]] || { curl -sL -o bin/yt-dlp https://github.com/yt-dlp/yt-dlp/releases/latest/download/yt-dlp_macos && chmod +x bin/yt-dlp; }
chmod +x host/yt-host.sh
D="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
mkdir -p "$D"
cat > "$D/com.ytindirici.host.json" <<J
{
  "name": "com.ytindirici.host",
  "description": "YT İndirici",
  "path": "$PWD/host/yt-host.sh",
  "type": "stdio",
  "allowed_origins": ["chrome-extension://mpfbcjikiggmichejoedgknicfndffnc/"]
}
J
command -v ffmpeg >/dev/null || echo "Uyarı: ffmpeg yok → brew install ffmpeg"
echo "Kuruldu. Chrome'da eklentiyi yenile."
