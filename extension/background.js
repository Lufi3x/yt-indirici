// içerik betiği sekme açamaz, buradan açılır
chrome.runtime.onMessage.addListener(({ v, f }, sender) => {
  if (/^[\w-]{11}$/.test(v) && ["mp3", "mp4", "4k"].includes(f))
    chrome.tabs.create({ url: `indir.html?v=${v}&f=${f}`, index: sender.tab.index + 1 });
});
