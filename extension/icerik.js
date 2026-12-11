const C = 100.53; // halka çevresi: 2π·16
let sifirla, sonP = 0;

// YouTube sayfa yenilemeden video değiştirir; düğme yoksa yeniden ekle
setInterval(() => {
  const player = document.querySelector("#movie_player");
  if (location.pathname !== "/watch" || !player || player.querySelector(".yti")) return;
  const box = document.createElement("div");
  box.className = "yti";
  box.innerHTML = `
    <button class="yti-ana" aria-label="İndir">
      <svg viewBox="0 0 36 36"><circle class="zemin" cx="18" cy="18" r="16"/><circle class="halka" cx="18" cy="18" r="16"/>
        <path class="ok" d="M18 10v11m-5-5 5 5 5-5M12 26h12"/><path class="tik" d="m12 18 4 4 8-8"/></svg>
    </button>
    <div class="yti-secenek"><button data-f="mp3">MP3</button><button data-f="mp4">1080p</button><button data-f="4k">4K</button></div>
    <div class="yti-durum"></div>`;
  // tıklama videoyu durdurup başlatmasın
  ["click", "mousedown", "dblclick"].forEach(t => box.addEventListener(t, e => e.stopPropagation()));
  box.querySelectorAll("[data-f]").forEach(b => b.onclick = () =>
    chrome.runtime.sendMessage({ hedef: "bg", tip: "baslat", v: new URLSearchParams(location.search).get("v"), f: b.dataset.f }));
  player.appendChild(box);
}, 1000);

chrome.runtime.onMessage.addListener(m => {
  if (m.tip !== "durum") return;
  const box = document.querySelector(".yti");
  if (!box) return;
  clearTimeout(sifirla);
  if (m.p != null && m.p >= 0) sonP = m.p; // yüzdesiz mesajlarda son yüzde kalsın (NaN yazmasın)
  const p = sonP, durum = m.p === 1 ? "bitti" : m.p === -1 ? "hata" : "calisiyor";
  box.dataset.durum = durum;
  box.querySelector(".halka").style.strokeDashoffset = C * (1 - (m.p === -1 ? 1 : p));
  box.querySelector(".yti-durum").textContent = durum === "calisiyor" ? `${m.metin.split(" ")[0]} %${Math.round(p * 100)}`
    : durum === "bitti" ? "İndirildi" : m.metin.replace(/^Hata: /, "");
  box.title = m.metin;
  if (durum !== "calisiyor") sonP = 0, sifirla = setTimeout(() => delete box.dataset.durum, 5000);
});
