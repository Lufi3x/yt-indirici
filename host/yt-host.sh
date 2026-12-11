#!/bin/zsh
# Chrome Native Messaging yardımcısı: Chrome bunu kendisi başlatır, terminal gerekmez.
DIR=${0:A:h:h}
FF=/opt/homebrew/bin
[[ -x $FF/ffmpeg ]] || FF=/usr/local/bin

reply() { local n=$(printf %s "$1" | wc -c | tr -d " "); printf "\\x$(printf %02x $n)\\x00\\x00\\x00%s" "$1"; }  # mesajlar <256 bayt
notify() { osascript -e "display notification \"$1\" with title \"YT İndirici\""; }

len=$(dd bs=4 count=1 2>/dev/null | od -An -tu4 | tr -d ' ')
msg=$(dd bs=$len count=1 2>/dev/null)
url=$(print -r -- $msg | plutil -extract url raw -o - - 2>/dev/null)
fmt=$(print -r -- $msg | plutil -extract fmt raw -o - - 2>/dev/null)

[[ $url =~ '^https://((www|m|music)\.)?youtube\.com/|^https://youtu\.be/' ]] || { reply '{"hata":"geçersiz link"}'; exit; }
case $fmt in
  mp3) opts=(-x --audio-format mp3 --audio-quality 0) ;;
  mp4) opts=(-S res:1080,vcodec:h264,acodec:m4a --merge-output-format mp4) ;;
  4k)  opts=(-S res:2160 --merge-output-format mp4) ;;
  *)   reply '{"hata":"geçersiz format"}'; exit ;;
esac
[[ -x $FF/ffmpeg ]] || { reply '{"hata":"ffmpeg yok: brew install ffmpeg"}'; exit; }

# Chrome yanıttan sonra yardımcıyı kapatır; indirme ondan bağımsız devam etsin
( if "$DIR/bin/yt-dlp" --no-playlist --ffmpeg-location "$FF" -o "$HOME/Downloads/%(title)s [%(id)s].%(ext)s" "${opts[@]}" -- "$url"
  then notify "${fmt:u} indirildi → İndirilenler"
  else notify "İndirme hatası"; fi ) </dev/null >/dev/null 2>&1 &!
reply '{"tamam":true}'
