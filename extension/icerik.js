// YouTube sayfa yenilemeden video değiştirir; düğme yoksa yeniden ekle
setInterval(() => {
  const player = document.querySelector("#movie_player");
  if (location.pathname !== "/watch" || !player || player.querySelector(".yti")) return;
  const box = document.createElement("div");
  box.className = "yti";
  box.innerHTML = `<button class="yti-ana">⬇ İndir</button>
    <div class="yti-menu"><button data-f="mp3">MP3</button><button data-f="mp4">MP4 1080p</button><button data-f="4k">4K</button></div>`;
  // tıklama videoyu durdurup başlatmasın
  ["click", "mousedown", "dblclick"].forEach(t => box.addEventListener(t, e => e.stopPropagation()));
  box.querySelector(".yti-ana").onclick = () => box.classList.toggle("acik");
  box.querySelectorAll("[data-f]").forEach(b => b.onclick = () => {
    box.classList.remove("acik");
    chrome.runtime.sendMessage({ v: new URLSearchParams(location.search).get("v"), f: b.dataset.f });
  });
  player.appendChild(box);
}, 1000);
