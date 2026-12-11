const ETIKET = "⬇ İndir";
let sifirla;

// YouTube sayfa yenilemeden video değiştirir; düğme yoksa yeniden ekle
setInterval(() => {
  const player = document.querySelector("#movie_player");
  if (location.pathname !== "/watch" || !player || player.querySelector(".yti")) return;
  const box = document.createElement("div");
  box.className = "yti";
  box.innerHTML = `<button class="yti-ana">${ETIKET}</button>
    <div class="yti-menu"><button data-f="mp3">MP3</button><button data-f="mp4">MP4 1080p</button><button data-f="4k">4K</button></div>`;
  // tıklama videoyu durdurup başlatmasın
  ["click", "mousedown", "dblclick"].forEach(t => box.addEventListener(t, e => e.stopPropagation()));
  box.querySelector(".yti-ana").onclick = () => box.classList.toggle("acik");
  box.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
    box.classList.remove("acik");
    chrome.runtime.sendMessage({ hedef: "bg", tip: "baslat", v: new URLSearchParams(location.search).get("v"), f: b.dataset.f });
  });
  player.appendChild(box);
}, 1000);

chrome.runtime.onMessage.addListener(m => {
  if (m.tip !== "durum") return;
  const box = document.querySelector(".yti"), btn = box?.querySelector(".yti-ana");
  if (!btn) return;
  clearTimeout(sifirla);
  const bitti = m.p === 1 || m.p === -1;
  btn.textContent = m.p === 1 ? "✓ İndirildi" : m.p === -1 ? "✕ " + m.metin.replace(/^Hata: /, "") : `${Math.round(m.p * 100)}% ${m.metin.split(" ")[0]}`;
  btn.title = m.metin;
  box.classList.toggle("calisiyor", !bitti);
  box.style.setProperty("--p", Math.max(0, m.p) * 100 + "%");
  if (bitti) sifirla = setTimeout(() => { btn.textContent = ETIKET; box.style.setProperty("--p", "0%"); }, 5000);
});
