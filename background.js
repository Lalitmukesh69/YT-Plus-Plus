/**
 * @fileoverview Background script handles initial configuration defaults,
 * tab updates listener for URL redirection, and key commands listener interface.
 */

// Default settings
/**
 * ConfigManager encapsulating defaults and storage interface.
 */
const ConfigManager = {
  defaults: {
    hideSidebarShorts: true,
    hideHomeShorts: true,
    hideSubscriptionShorts: true,
    hideSearchShorts: true,
    hideRecommendedShorts: true,
    hidePlayables: true,
    redirectShorts: true,
    theme: 'cyberpunk',
    strictMode: false,
    enableDebugLogs: false,
    hideSurveys: true,
    hideMerchandise: true,
    totalBlocked: 0
  },
  get(keys, callback) {
    chrome.storage.local.get(keys || Object.keys(this.defaults), callback);
  },
  set(settings, callback) {
    chrome.storage.local.set(settings, callback);
  }
};

// Initialize settings on installation
chrome.runtime.onInstalled.addListener(() => {
  ConfigManager.get(null, (result) => {
    const updatedSettings = {};
    for (const key in ConfigManager.defaults) {
      if (result[key] === undefined) {
        updatedSettings[key] = ConfigManager.defaults[key];
      }
    }
    if (Object.keys(updatedSettings).length > 0) {
      ConfigManager.set(updatedSettings);
    }
  });
});

// Listener for tab URL updates to perform redirect of Shorts URLs
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // We look for URL updates
  if (changeInfo.url && changeInfo.url.includes("youtube.com/shorts/")) {
    ConfigManager.get({ redirectShorts: true }, (settings) => {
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

// Listener for shortcut commands to open side panel
chrome.commands.onCommand.addListener((command) => {
  if (command === "open_sidebar") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].id) {
        chrome.sidePanel.open({ windowId: tabs[0].windowId }).catch((err) => {
          console.error("[YT++] Error opening side panel via command:", err);
        });
      }
    });
  }
});
