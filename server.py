#!/usr/bin/env python3
"""Yerel indirici: eklentiden gelen isteği yt-dlp ile ~/Downloads'a indirir."""
import json, subprocess, threading, os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

PORT = 9917
OUT = os.path.expanduser("~/Downloads/%(title)s [%(id)s].%(ext)s")
FORMATS = {
    "mp3": ["-x", "--audio-format", "mp3", "--audio-quality", "0"],
    "mp4": ["-S", "res:1080,vcodec:h264,acodec:m4a", "--merge-output-format", "mp4"],
    "4k":  ["-S", "res:2160", "--merge-output-format", "mp4"],
}
HOSTS = {"youtube.com", "www.youtube.com", "m.youtube.com", "music.youtube.com", "youtu.be"}


def valid_url(u):
    p = urlparse(u)
    return p.scheme == "https" and p.hostname in HOSTS


def notify(msg):
    subprocess.run(["osascript", "-e", f"display notification {json.dumps(msg, ensure_ascii=False)} with title \"YT İndirici\""])


def download(url, fmt):
    # --no-playlist: list=... içeren linkte tüm listeyi indirmesin
    r = subprocess.run(["yt-dlp", "--no-playlist", "-o", OUT, *FORMATS[fmt], url],
                       capture_output=True, text=True)
    notify(f"{fmt.upper()} indirildi → İndirilenler" if r.returncode == 0 else "Hata: " + (r.stderr.strip().splitlines() or ["?"])[-1][:120])


class H(BaseHTTPRequestHandler):
    def _ok_origin(self):
        # yalnızca eklenti çağırabilsin; başka siteler localhost'a istek atamasın
        return self.headers.get("Origin", "").startswith("chrome-extension://")

    def _send(self, code, body):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", self.headers.get("Origin", ""))
        self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def do_POST(self):
        if not self._ok_origin():
            return self._send(403, {"hata": "izin yok"})
        try:
            data = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0)))[:4096])
            url, fmt = data["url"], data["fmt"]
        except Exception:
            return self._send(400, {"hata": "bozuk istek"})
        if fmt not in FORMATS or not valid_url(url):
            return self._send(400, {"hata": "geçersiz link/format"})
        threading.Thread(target=download, args=(url, fmt), daemon=True).start()
        self._send(200, {"tamam": True})

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    assert valid_url("https://www.youtube.com/watch?v=x") and not valid_url("https://evil.com/?youtube.com")
    print(f"YT İndirici çalışıyor: 127.0.0.1:{PORT}  (kapatmak için Ctrl+C)")
    ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
