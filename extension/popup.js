const durum = document.getElementById("durum");
document.querySelectorAll("button").forEach(b => b.onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https:\/\/(www\.|m\.|music\.)?youtube\.com\/|^https:\/\/youtu\.be\//.test(tab.url || "")) {
    durum.textContent = "Önce bir YouTube videosu aç.";
    return;
  }
  durum.textContent = "Gönderiliyor…";
  try {
    const r = await fetch("http://127.0.0.1:9917/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: tab.url, fmt: b.dataset.fmt }),
    });
    durum.textContent = r.ok ? "İndiriliyor, bitince bildirim gelecek." : "Hata: " + (await r.json()).hata;
  } catch {
    durum.textContent = "Sunucu kapalı. Terminalde: python3 server.py";
  }
});
