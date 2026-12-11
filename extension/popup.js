const durum = document.getElementById("durum");
document.querySelectorAll("button").forEach(b => b.onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https:\/\/((www|m|music)\.)?youtube\.com\/|^https:\/\/youtu\.be\//.test(tab.url || "")) {
    durum.textContent = "Önce bir YouTube videosu aç.";
    return;
  }
  durum.textContent = "Gönderiliyor…";
  chrome.runtime.sendNativeMessage("com.ytindirici.host", { url: tab.url, fmt: b.dataset.fmt }, r => {
    if (chrome.runtime.lastError) durum.textContent = "Yardımcı kurulu değil. Klasörde: ./kur.sh";
    else durum.textContent = r.tamam ? "İndiriliyor, bitince bildirim gelecek." : "Hata: " + r.hata;
  });
});
