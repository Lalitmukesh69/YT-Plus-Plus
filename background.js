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
    enableDebugLogs: false,
    hideSurveys: true,
    hideMerchandise: true,
    keywordCaseSensitive: false,
    keywordRegex: false,
    blockedChannels: [],
    whitelistedChannels: [],
    redirectTarget: 'watch',
    blockHistory: {},
    blockCategories: { shorts: 0, playables: 0, other: 0 },
    hideComments: false,
    hideLiveChat: false,
    hideEndScreens: false,
    hideInfoCards: false,
    autoExpandDescription: false,
    autoCollapseDescription: false,
    hideCommunityPosts: false,
    hideMixesPlaylists: false,
    hideMoviesStore: false,
    hideBreakingNews: false,
    customUserCss: "",
    searchOnlyMode: false,
    autoTheaterMode: false,
    hideDonations: false,
    hideThumbnailMetrics: false,
    hidePlayerProgress: false,
    hideJoinButtons: false,
    pomodoroActive: false,
    pomodoroEndTime: 0,
    hidePremiumUpsells: false,
    hideNotificationBell: false,
    hideCreateIcon: false,
    hideVoiceSearch: false,
    hideYoutubeKids: false,
    hideEndScreenChannelLogo: false,
    autoUnmute: false,
    autoMaxQuality: false,
    hideShoppingShelf: false,
    customProfiles: {},
    hideProfileAvatar: false,
    useCloudSync: false,
    hideAutoplayQueue: false,
    customPrimaryColor: "#ff0055",
    customSecondaryColor: "#00f2fe",
    blockedItemsLog: [],
    hideSponsoredAds: false,
    hidePeopleAlsoSearchFor: false,
    mobileLayoutEmulation: false,
    playbackSpeed: "1",
    audioOnlyMode: false,
    enablePrivacyRedirect: false,
    hideProductOverlays: false,
    benchmarkTime: 0,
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
    ConfigManager.get({ redirectShorts: true, redirectTarget: 'watch' }, (settings) => {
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
            let newUrl = `https://www.youtube.com/watch?v=${videoId}${url.search}`;
            const target = settings.redirectTarget || 'watch';
            if (target === 'embed') {
              newUrl = `https://www.youtube.com/embed/${videoId}${url.search}`;
            } else if (target === 'piped') {
              newUrl = `https://piped.video/watch?v=${videoId}${url.search}`;
            } else if (target === 'invidious') {
              newUrl = `https://yewtu.be/watch?v=${videoId}${url.search}`;
            }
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
if (typeof chrome.sidePanel !== 'undefined' && chrome.sidePanel.setPanelBehavior) {
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error("[YT++] Error setting panel behavior:", error));
}

// Listener for shortcut commands to open side panel
chrome.commands.onCommand.addListener((command) => {
  if (command === "open_sidebar") {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0] && tabs[0].id) {
        if (typeof chrome.sidePanel !== 'undefined' && chrome.sidePanel.open) {
          chrome.sidePanel.open({ windowId: tabs[0].windowId }).catch((err) => {
            console.error("[YT++] Error opening side panel via command:", err);
          });
        } else {
          console.warn("[YT++] sidePanel.open is not supported on this browser.");
        }
      }
    });
  }
});

// Register Context Menu for selecting and adding keyword filters
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "add_to_blocklist",
    title: "Block keyword '%s'",
    contexts: ["selection"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "add_to_blocklist" && info.selectionText) {
    const selectedText = info.selectionText.trim();
    if (selectedText) {
      chrome.storage.local.get({ blockedKeywords: [] }, (data) => {
        const keywords = data.blockedKeywords || [];
        if (!keywords.includes(selectedText)) {
          keywords.push(selectedText);
          chrome.storage.local.set({ blockedKeywords: keywords }, () => {
            console.log(`[YT++] Added keyword filter via context menu: "${selectedText}"`);
          });
        }
      });
    }
  }
});

// PR 34 Checkpoint

// PR 35 Checkpoint

// PR 36 Checkpoint

// PR 37 Checkpoint

// PR 38 Checkpoint

// PR 41 Checkpoint

// PR 42 Checkpoint

// PR 45 Checkpoint

// PR 47 Checkpoint

// PR 50 Checkpoint
