import { FFmpeg } from "./lib/ffmpeg/index.js";

let id, fmt, durum; // her iş için mesaj dinleyicisi ayarlar; işler sırayla çalışır
// User-Agent'ı rules.json ayarlıyor (fetch UA'yı değiştiremez)
// android_vr 2026-08'den beri googlevideo'da 403; yt-dlp'nin JS'siz varsayılanı visionos
const CLIENT = { clientName: "VISIONOS", clientVersion: "1.02", deviceMake: "Apple", deviceModel: "RealityDevice17,1",
  osName: "visionOS", osVersion: "26.5.23O471", hl: "tr" };

// fetch "Failed to fetch" der, hangi adım olduğunu söylemez
const get = (step, url, opt) => fetch(url, opt).catch(e => { throw new Error(`${step}: ${e.message}`); });

async function player() {
  const html = await (await get("YouTube ana sayfası", "https://www.youtube.com/", { credentials: "omit" })).text();
  const vd = html.match(/"VISITOR_DATA":"([^"]+)"/)?.[1] || "";
  const r = await get("Video bilgisi", "https://www.youtube.com/youtubei/v1/player?prettyPrint=false", {
    method: "POST", credentials: "omit",
    headers: { "Content-Type": "application/json", "X-Goog-Visitor-Id": vd,
      "X-YouTube-Client-Name": "101", "X-YouTube-Client-Version": CLIENT.clientVersion },
    body: JSON.stringify({ videoId: id, context: { client: { ...CLIENT, visitorData: vd } } }),
  });
  if (!r.ok) throw new Error(`Video bilgisi: HTTP ${r.status}`);
  const d = await r.json();
  if (d.playabilityStatus?.status !== "OK") throw new Error(d.playabilityStatus?.reason || "Video açılamadı");
  return d;
}

function pick(d) {
  const fs = d.streamingData.adaptiveFormats.filter(f => f.url && f.contentLength);
  const audio = fs.find(f => f.itag === 140) || fs.filter(f => f.mimeType.startsWith("audio/mp4")).sort((a, b) => b.bitrate - a.bitrate)[0];
  if (fmt === "mp3") return { audio };
  const maxH = fmt === "4k" ? 2160 : 1080;
  const codec = f => f.mimeType.includes("av01") ? 2 : f.mimeType.includes("avc1") ? 1 : 0;
  const video = fs.filter(f => f.mimeType.startsWith("video/") && f.height <= maxH && (fmt === "4k" || codec(f) === 1))
    .sort((a, b) => b.height - a.height || codec(b) - codec(a) || b.bitrate - a.bitrate)[0];
  return { audio, video };
}

// googlevideo tek seferde büyük isteği yavaşlatıyor: 10 MB'lık parçalar, 4 paralel
async function grab(f, label, share, base) {
  const size = +f.contentLength, CH = 10 << 20, starts = [], parts = [];
  for (let s = 0; s < size; s += CH) starts.push(s);
  let next = 0, done = 0;
  const worker = async () => {
    while (next < starts.length) {
      const k = next++, s = starts[k], e = Math.min(s + CH, size) - 1;
      for (let t = 1; ; t++) {
        const r = await fetch(`${f.url}&range=${s}-${e}`, { credentials: "omit" }).catch(() => null);
        if (r?.ok) { parts[k] = await r.blob(); break; }
        if (t === 3) throw new Error(`${label} indirilemedi (${r ? r.status : "bağlantı"})`);
      }
      done += parts[k].size;
      durum(`${label} indiriliyor… ${(done / 1048576).toFixed(0)} / ${(size / 1048576).toFixed(0)} MB`, base + share * done / size);
    }
  };
  await Promise.all([0, 1, 2, 3].map(worker));
  return new Blob(parts);
}

async function main(tabId) {
  if (!/^[\w-]{11}$/.test(id) || !["mp3", "mp4", "4k"].includes(fmt)) throw new Error("Geçersiz istek");
  durum("Video bilgisi alınıyor…");
  const d = await player();
  const title = d.videoDetails.title;
  const { audio, video } = pick(d);
  if (!audio || (fmt !== "mp3" && !video)) throw new Error("Uygun format bulunamadı");

  const a = await grab(audio, "Ses", video ? 0.15 : 0.6, 0);
  const v = video && await grab(video, "Görüntü", 0.65, 0.15);

  durum("Dönüştürülüyor…", 0.8);
  const ff = new FFmpeg();
  await ff.load({ coreURL: chrome.runtime.getURL("lib/core/ffmpeg-core.js"), wasmURL: chrome.runtime.getURL("lib/core/ffmpeg-core.wasm") });
  ff.on("progress", ({ progress }) => progress > 0 && progress <= 1 && durum("Dönüştürülüyor…", 0.8 + 0.2 * progress));
  await ff.createDir("/in");
  // WORKERFS: girdiler belleğe kopyalanmaz. shortcut: çıktı bellekte tutuluyor, çok uzun 4K'da (~2 GB+) yetmeyebilir
  await ff.mount("WORKERFS", { blobs: [{ name: "a", data: a }, ...(v ? [{ name: "v", data: v }] : [])] }, "/in");
  const out = fmt === "mp3" ? "out.mp3" : "out.mp4";
  const args = fmt === "mp3"
    ? ["-i", "/in/a", "-vn", "-c:a", "libmp3lame", "-q:a", "0", out]
    : ["-i", "/in/v", "-i", "/in/a", "-map", "0:v", "-map", "1:a", "-c", "copy", out];
  if (await ff.exec(args) !== 0) throw new Error("Dönüştürme başarısız");
  const data = await ff.readFile(out);
  ff.terminate();

  const url = URL.createObjectURL(new Blob([data], { type: fmt === "mp3" ? "audio/mpeg" : "video/mp4" }));
  const name = title.replace(/[\\/:*?"<>|~\x00-\x1f]/g, "").trim().slice(0, 150) || id;
  // offscreen'de downloads API yok; arka plan indirir
  chrome.runtime.sendMessage({ hedef: "bg", tip: "indir", url, filename: `${name}.${out.split(".")[1]}`, tabId });
  durum("İndirildi", 1);
}

let kuyruk = Promise.resolve();
chrome.runtime.onMessage.addListener((m, _, cevap) => {
  if (m.hedef !== "offscreen") return;
  cevap(true);
  kuyruk = kuyruk.then(() => {
    id = m.v; fmt = m.f;
    durum = (metin, p) => chrome.runtime.sendMessage({ hedef: "bg", tip: "durum", tabId: m.tabId, metin, p });
    durum("Sırada…", 0);
    return main(m.tabId).catch(e => durum("Hata: " + e.message, -1));
  });
});
