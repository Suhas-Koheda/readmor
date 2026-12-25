chrome.runtime.onInstalled.addListener(() =>
  chrome.contextMenus.create({
    id: "lookup",
    title: "Look up in ReadMor",
    contexts: ["selection"],
  }),
);
chrome.action.onClicked.addListener(async (tab) => {
  const url = new URL(tab.url);
  if (
    url.protocol !== "https:" &&
    !["localhost", "127.0.0.1"].includes(url.hostname)
  )
    return;
  await chrome.storage.local.set({ origin: url.origin });
  await chrome.action.setBadgeText({ text: "OK" });
});
chrome.contextMenus.onClicked.addListener(async ({ selectionText }) => {
  const { origin } = await chrome.storage.local.get("origin");
  if (!origin) {
    await chrome.action.setBadgeText({ text: "Setup" });
    return;
  }
  if (selectionText?.trim())
    chrome.tabs.create({
      url:
        origin +
        "/?q=" +
        encodeURIComponent(selectionText.trim().slice(0, 120)),
    });
});
