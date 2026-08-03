// Default settings
const DEFAULT_SETTINGS = {
  hideSidebarShorts: true,
  hideHomeShorts: true,
  hideSubscriptionShorts: true,
  hideSearchShorts: true,
  hideRecommendedShorts: true,
  hidePlayables: true,
  redirectShorts: true,
  theme: 'cyberpunk',
  totalBlocked: 0
};

// Initialize settings on installation
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(Object.keys(DEFAULT_SETTINGS), (result) => {
    const updatedSettings = {};
    for (const key in DEFAULT_SETTINGS) {
      if (result[key] === undefined) {
        updatedSettings[key] = DEFAULT_SETTINGS[key];
      }
    }
    if (Object.keys(updatedSettings).length > 0) {
      chrome.storage.local.set(updatedSettings);
    }
  });
});

// Listener for tab URL updates to perform redirect of Shorts URLs
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // We look for URL updates
  if (changeInfo.url && changeInfo.url.includes("youtube.com/shorts/")) {
    chrome.storage.local.get({ redirectShorts: true }, (settings) => {
      if (settings.redirectShorts) {
        const urlStr = changeInfo.url;
        try {
          const url = new URL(urlStr);
          const pathParts = url.pathname.split('/');
          // pathname is like /shorts/VIDEO_ID
          const shortsIndex = pathParts.indexOf('shorts');
          if (shortsIndex !== -1 && pathParts[shortsIndex + 1]) {
            const videoId = pathParts[shortsIndex + 1];
            // Construct new URL keeping any query params (like t= for time)
            const newUrl = `https://www.youtube.com/watch?v=${videoId}${url.search}`;
            chrome.tabs.update(tabId, { url: newUrl });
          }
        } catch (e) {
          console.error("YT++ Error parsing redirect URL:", e);
        }
      }
    });
  }
});

// Enable opening the side panel by clicking the toolbar action icon
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error("[YT++] Error setting panel behavior:", error));
