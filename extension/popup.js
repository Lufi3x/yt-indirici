const durum = document.getElementById("durum");
document.querySelectorAll("button").forEach(b => b.onclick = async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const u = new URL(tab.url || "about:blank");
  const id = /(^|\.)youtube\.com$/.test(u.hostname)
    ? u.searchParams.get("v") || u.pathname.match(/^\/(shorts|live)\/([\w-]{11})/)?.[2]
    : u.hostname === "youtu.be" ? u.pathname.slice(1, 12) : null;
  if (!id) { durum.textContent = "Önce bir YouTube videosu aç."; return; }
  chrome.tabs.create({ url: `indir.html?v=${encodeURIComponent(id)}&f=${b.dataset.fmt}` });
});
