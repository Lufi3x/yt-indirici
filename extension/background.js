// İndirme görünmez bir offscreen sayfasında yapılır (ffmpeg worker'ı burada çalışmaz), durum sekmeye iletilir
async function offscreen() {
  if ((await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] })).length) return;
  await chrome.offscreen.createDocument({ url: "offscreen.html", reasons: ["WORKERS", "BLOBS"], justification: "Video indirme ve birleştirme" });
}

chrome.runtime.onMessage.addListener((m, sender) => {
  if (m.hedef === "bg" && m.tip === "durum") chrome.tabs.sendMessage(m.tabId, m).catch(() => {});
  else if (m.hedef === "bg" && m.tip === "indir") chrome.downloads.download({ url: m.url, filename: m.filename });
  else if (m.hedef === "bg" && m.tip === "baslat" && /^[\w-]{11}$/.test(m.v) && ["mp3", "mp4", "4k"].includes(m.f)) {
    const tabId = m.tabId ?? sender.tab.id;
    offscreen().then(async () => {
      // yeni açılan offscreen sayfası dinlemeye hazır olana kadar tekrar dene
      for (let i = 0; i < 50; i++) {
        if (await chrome.runtime.sendMessage({ hedef: "offscreen", v: m.v, f: m.f, tabId }).catch(() => false)) return;
        await new Promise(r => setTimeout(r, 100));
      }
    });
  }
});
