/**
 * @fileoverview Content script running in the YouTube tab context.
 * Utilizes MutationObserver to actively filter out layout nodes.
 */

/* ==========================================================================
   YT++ Content Script (Runs on youtube.com)
   ========================================================================== */


const SELECTORS = {
  sidebar: 'ytd-guide-entry-renderer:not([data-yt-blocked]), ytd-mini-guide-entry-renderer:not([data-yt-blocked]), ytd-guide-entry-renderer:has(a[href*="/shorts"]):not([data-yt-blocked]), ytd-mini-guide-entry-renderer:has(a[href*="/shorts"]):not([data-yt-blocked]), ytmusic-guide-entry-renderer:has(a[href*="/shorts"]):not([data-yt-blocked])',
  home: 'ytd-rich-section-renderer:not([data-yt-blocked]), ytd-rich-shelf-renderer:not([data-yt-blocked]), ytd-reel-shelf-renderer:not([data-yt-blocked]), ytmusic-carousel-shelf-renderer:has(a[href*="/shorts"]):not([data-yt-blocked]), ytmusic-shelf-renderer:has(a[href*="/shorts"]):not([data-yt-blocked])',
  subscriptions: 'ytd-grid-video-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked]), ytd-rich-item-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked])',
  search: 'ytd-reel-shelf-renderer:not([data-yt-blocked]), ytd-video-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked]), ytmusic-responsive-list-item-renderer:has(a[href*="/shorts"]):not([data-yt-blocked])',
  recommended: 'ytd-compact-video-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked]), ytd-reel-shelf-renderer:not([data-yt-blocked]), ytmusic-responsive-list-item-renderer:has(a[href*="/shorts"]):not([data-yt-blocked])',
  playables: 'ytd-rich-section-renderer:not([data-yt-blocked])',
  surveys: 'ytd-survey-renderer:not([data-yt-blocked])',
  merchandise: 'ytd-merch-shelf-renderer:not([data-yt-blocked])'
};


const logger = {
  log(...args) {
    if (activeSettings.enableDebugLogs) {
      console.log('[YT++] Debug:', ...args);
    }
  }
};

let activeSettings = {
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
  blockedKeywords: [],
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
  hidePremiumUpsells: false,
  hideNotificationBell: false,
  hideCreateIcon: false,
  hideVoiceSearch: false,
  hideYoutubeKids: false,
  hideEndScreenChannelLogo: false,
  autoUnmute: false,
  autoMaxQuality: false,
  hideShoppingShelf: false,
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
};

let sessionBlockedCount = 0;
let pendingBlockedIncrement = 0;
let pendingCategoriesIncrement = { shorts: 0, playables: 0, other: 0 };
let updateTimeout = null;

// Initialize
function init() {
  chrome.storage.local.get(null, (settings) => {
    // Merge defaults
    activeSettings = { ...activeSettings, ...settings };
    
    // Apply styling classes to HTML
    applyStylingClasses();
    
    // Apply custom user CSS
    applyCustomUserCss();

    // Apply custom theme colors
    applyCustomThemeColors();
    
    // Check if current page is Shorts and redirect
    checkUrlAndRedirect();
    
    // Start DOM observers
    startObserver();
  });
}

// Apply HTML classes to drive the CSS hiding rules
/**
 * Applies layout classes to the documentElement for CSS mapping.
 */
function applyStylingClasses() {
  const html = document.documentElement;
  
  const toggleClass = (className, shouldAdd) => {
    if (shouldAdd) {
      html.classList.add(className);
    } else {
      html.classList.remove(className);
    }
  };
  
  toggleClass('yt-hide-sidebar-shorts', activeSettings.hideSidebarShorts);
  toggleClass('yt-hide-home-shorts', activeSettings.hideHomeShorts);
  toggleClass('yt-hide-subscription-shorts', activeSettings.hideSubscriptionShorts);
  toggleClass('yt-hide-search-shorts', activeSettings.hideSearchShorts);
  toggleClass('yt-hide-recommended-shorts', activeSettings.hideRecommendedShorts);
  toggleClass('yt-hide-playables', activeSettings.hidePlayables);
  toggleClass('yt-hide-surveys', activeSettings.hideSurveys);
  toggleClass('yt-hide-merchandise', activeSettings.hideMerchandise);
  toggleClass('yt-hide-comments', activeSettings.hideComments);
  toggleClass('yt-hide-live-chat', activeSettings.hideLiveChat);
  toggleClass('yt-hide-end-screens', activeSettings.hideEndScreens);
  toggleClass('yt-hide-info-cards', activeSettings.hideInfoCards);
  toggleClass('yt-hide-community-posts', activeSettings.hideCommunityPosts);
  toggleClass('yt-hide-mixes-playlists', activeSettings.hideMixesPlaylists);
  toggleClass('yt-hide-movies-store', activeSettings.hideMoviesStore);
  toggleClass('yt-hide-breaking-news', activeSettings.hideBreakingNews);
  toggleClass('yt-search-only-mode', activeSettings.searchOnlyMode);
  toggleClass('yt-hide-donations', activeSettings.hideDonations);
  toggleClass('yt-hide-thumbnail-metrics', activeSettings.hideThumbnailMetrics);
  toggleClass('yt-hide-player-progress', activeSettings.hidePlayerProgress);
  toggleClass('yt-hide-join-buttons', activeSettings.hideJoinButtons);
  toggleClass('yt-hide-premium-upsells', activeSettings.hidePremiumUpsells);
  toggleClass('yt-hide-notification-bell', activeSettings.hideNotificationBell);
  toggleClass('yt-hide-create-icon', activeSettings.hideCreateIcon);
  toggleClass('yt-hide-voice-search', activeSettings.hideVoiceSearch);
  toggleClass('yt-hide-youtube-kids', activeSettings.hideYoutubeKids);
  toggleClass('yt-hide-endscreen-logo', activeSettings.hideEndScreenChannelLogo);
  toggleClass('yt-hide-shopping-shelf', activeSettings.hideShoppingShelf);
  toggleClass('yt-hide-profile-avatar', activeSettings.hideProfileAvatar);
  toggleClass('yt-hide-autoplay-queue', activeSettings.hideAutoplayQueue);
  toggleClass('yt-hide-sponsored-ads', activeSettings.hideSponsoredAds);
  toggleClass('yt-hide-people-search', activeSettings.hidePeopleAlsoSearchFor);
  toggleClass('yt-mobile-layout', activeSettings.mobileLayoutEmulation);
  toggleClass('yt-audio-only-mode', activeSettings.audioOnlyMode);
  toggleClass('yt-hide-product-overlays', activeSettings.hideProductOverlays);
  
  // Apply theme class to body or elements
  html.setAttribute('data-yt-theme', activeSettings.theme);
}

// Redirect client-side YouTube Shorts to watch page
function checkUrlAndRedirect() {
  if (activeSettings.redirectShorts && window.location.pathname.includes('/shorts/')) {
    const parts = window.location.pathname.split('/shorts/');
    if (parts[1]) {
      const videoId = parts[1].split('?')[0];
      if (videoId) {
        logger.log(`Redirecting Shorts video ${videoId} to standard player.`);
        let newUrl = `https://www.youtube.com/watch?v=${videoId}${window.location.search}`;
        const target = activeSettings.redirectTarget || 'watch';
        if (target === 'embed') {
          newUrl = `https://www.youtube.com/embed/${videoId}${window.location.search}`;
        } else if (target === 'piped') {
          newUrl = `https://piped.video/watch?v=${videoId}${window.location.search}`;
        } else if (target === 'invidious') {
          newUrl = `https://yewtu.be/watch?v=${videoId}${window.location.search}`;
        }
        window.location.replace(newUrl);
      }
    }
  }

  // Watch page privacy frontend redirect (PR 49)
  if (activeSettings.enablePrivacyRedirect && window.location.pathname.includes('/watch')) {
    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get('v');
    if (videoId) {
      const target = activeSettings.redirectTarget || 'watch';
      let dest = '';
      if (target === 'piped') {
        dest = `https://piped.video/watch?v=${videoId}${window.location.search}`;
      } else if (target === 'invidious') {
        dest = `https://yewtu.be/watch?v=${videoId}${window.location.search}`;
      }
      if (dest) {
        logger.log(`Redirecting watch page to privacy frontend: ${dest}`);
        window.location.replace(dest);
      }
    }
  }
}

// Periodically check URL for fast SPA navigation interception
setInterval(checkUrlAndRedirect, 150);
document.addEventListener("yt-navigate-finish", checkUrlAndRedirect);
document.addEventListener("yt-page-data-updated", checkUrlAndRedirect);

// Start MutationObserver to scan DOM for new items to hide and count
function startObserver() {
  const observer = new MutationObserver(() => {
    scanAndCountBlocked();
  });
  
  // Safely wait for body to be loaded
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(scanAndCountBlocked, 500);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, { childList: true, subtree: true });
      setTimeout(scanAndCountBlocked, 500);
    });
  }
}

// Helper to check if element channel matches whitelistedChannels
function isWhitelistedCreator(el) {
  if (!activeSettings.whitelistedChannels || activeSettings.whitelistedChannels.length === 0) return false;
  const channelEl = el.querySelector('ytd-channel-name a, #channel-name a, #text-container.ytd-channel-name a, yt-formatted-string.ytd-channel-name a');
  if (channelEl && channelEl.textContent) {
    const name = channelEl.textContent.trim().toLowerCase();
    return activeSettings.whitelistedChannels.some(ch => name === ch.toLowerCase());
  }
  return false;
}

// Scan elements and update block counts
/**
 * Scans the active viewport containers for blacklisted nodes and increments counters.
 */
function scanAndCountBlocked() {
  const benchmarkStart = performance.now();
  let newlyBlocked = 0;
  const blockIncrement = { shorts: 0, playables: 0, other: 0 };
  const newlyBlockedList = [];
  
  // 1. Sidebar Shorts (Robust text-based & link-based check)
  if (activeSettings.hideSidebarShorts) {
    const sidebarElements = document.querySelectorAll(SELECTORS.sidebar);
    sidebarElements.forEach(el => {
      const hasShortsLink = el.querySelector('a[href*="/shorts"]') || el.querySelector('a[href*="shorts"]');
      const hasShortsText = el.textContent && el.textContent.toLowerCase().includes('shorts');
      
      if (hasShortsLink || hasShortsText) {
        el.setAttribute('data-yt-blocked', 'true');
        el.classList.add('yt-blocked-sidebar-item');
        newlyBlocked++;
      }
    });
  }
  
  // 2. Home Feed shelves (Robust attributes & text-based check)
  if (activeSettings.hideHomeShorts) {
    const homeShelves = document.querySelectorAll(SELECTORS.home);
    homeShelves.forEach(el => {
      const isShortsShelf = el.hasAttribute('is-shorts') || 
                            el.tagName.toLowerCase() === 'ytd-reel-shelf-renderer' ||
                            (el.textContent && el.textContent.toLowerCase().includes('shorts'));
      
      if (isShortsShelf) {
        el.setAttribute('data-yt-blocked', 'true');
        el.classList.add('yt-blocked-home-item');
        newlyBlocked++;
      }
    });
  }
  
  // 3. Subscriptions Feed Shorts
  if (activeSettings.hideSubscriptionShorts) {
    const subElements = document.querySelectorAll(SELECTORS.subscriptions);
    subElements.forEach(el => {
      el.setAttribute('data-yt-blocked', 'true');
      newlyBlocked++;
    });
  }
  
  // 4. Search Feed Shorts
  if (activeSettings.hideSearchShorts) {
    const searchElements = document.querySelectorAll(SELECTORS.search);
    searchElements.forEach(el => {
      el.setAttribute('data-yt-blocked', 'true');
      newlyBlocked++;
    });
  }
  
  // 5. Recommended Sidebar Shorts (Watch page)
  if (activeSettings.hideRecommendedShorts) {
    const recElements = document.querySelectorAll(SELECTORS.recommended);
    recElements.forEach(el => {
      el.setAttribute('data-yt-blocked', 'true');
      newlyBlocked++;
    });
  }
  
  // 6. Playables Feed (Robust attributes & text-based check)
  if (activeSettings.hidePlayables) {
    const playablesShelves = document.querySelectorAll(SELECTORS.playables);
    playablesShelves.forEach(el => {
      const hasPlayablesLink = el.querySelector('a[href*="/playables"]') || el.querySelector('[is-mini-game-card-shelf]');
      const hasPlayablesText = el.textContent && el.textContent.toLowerCase().includes('playables');
      
      if (hasPlayablesLink || hasPlayablesText) {
        el.setAttribute('data-yt-blocked', 'true');
        el.classList.add('yt-blocked-playables-item');
        newlyBlocked++;
      }
    });
  }
  
  
  // 7. Custom Keyword Blocklist
  if (activeSettings.blockedKeywords && activeSettings.blockedKeywords.length > 0) {
    const videoCards = document.querySelectorAll(
      'ytd-video-renderer:not([data-yt-blocked]), ' +
      'ytd-rich-item-renderer:not([data-yt-blocked])'
    );
    videoCards.forEach(el => {
      const titleEl = el.querySelector('#video-title');
      if (titleEl && titleEl.textContent) {
        const titleText = titleEl.textContent.toLowerCase();
        const matchesKeyword = activeSettings.blockedKeywords.some(kw => titleText.includes(kw.toLowerCase()));
        if (matchesKeyword) {
          el.setAttribute('data-yt-blocked', 'true');
          el.style.display = 'none';
          newlyBlocked++;
        }
      }
    });
  }

  
  // 8. Merchandise shelves
  if (activeSettings.hideMerchandise) {
    const merchElements = document.querySelectorAll(SELECTORS.merchandise);
    merchElements.forEach(el => {
      el.setAttribute('data-yt-blocked', 'true');
      el.classList.add('yt-blocked-merch-item');
      newlyBlocked++;
    });
  }

  
  // 9. Survey panels
  if (activeSettings.hideSurveys) {
    const surveyElements = document.querySelectorAll(SELECTORS.surveys);
    surveyElements.forEach(el => {
      el.setAttribute('data-yt-blocked', 'true');
      el.classList.add('yt-blocked-survey-item');
      newlyBlocked++;
      blockIncrement.other++;
      newlyBlockedList.push('Survey Panel');
    });
  }

  if (newlyBlocked > 0) {
    blockIncrement.shorts = Math.max(0, newlyBlocked - (blockIncrement.playables + blockIncrement.other));
    sessionBlockedCount += newlyBlocked;
    pendingBlockedIncrement += newlyBlocked;
    pendingCategoriesIncrement.shorts += blockIncrement.shorts;
    pendingCategoriesIncrement.playables += blockIncrement.playables;
    pendingCategoriesIncrement.other += blockIncrement.other;
    updateCounterInStorage();
    
    if (blockIncrement.shorts > 0) {
      for (let i = 0; i < blockIncrement.shorts; i++) {
        newlyBlockedList.push('Shorts Video/Shelf');
      }
    }
    
    chrome.storage.local.get({ blockedItemsLog: [] }, (data) => {
      let log = data.blockedItemsLog || [];
      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      newlyBlockedList.forEach(item => {
        log.unshift(`[${timestamp}] ${item}`);
      });
      log = log.slice(0, 15);
      chrome.storage.local.set({ blockedItemsLog: log });
    });

    // Broadcast stats update to side panel
    chrome.runtime.sendMessage({
      action: 'statsUpdated',
      sessionBlocked: sessionBlockedCount
    }).catch(() => { /* ignore */ });
  }

  // Handle Description toggles (Auto-Expand / Collapse)
  handleDescriptionToggles();

  // Handle Auto Theater Mode
  handleAutoTheaterMode();

  // Handle Auto Unmute
  handleAutoUnmute();

  // Handle Auto Quality
  handleAutoQuality();

  // Handle Playback Speed (PR 45)
  handlePlaybackSpeed();

  // Calculate and broadcast benchmark duration (PR 46)
  const duration = performance.now() - benchmarkStart;
  chrome.runtime.sendMessage({
    action: 'benchmarkUpdated',
    benchmarkTime: duration
  }).catch(() => { /* ignore */ });
}

// Auto playback speed controller (PR 45)
function handlePlaybackSpeed() {
  if (window.location.pathname.includes('/watch')) {
    const video = document.querySelector('video.html5-main-video');
    if (video && activeSettings.playbackSpeed) {
      const targetSpeed = parseFloat(activeSettings.playbackSpeed);
      if (video.playbackRate !== targetSpeed) {
        video.playbackRate = targetSpeed;
      }
    }
  }
}

// Debounce local storage increments to optimize performance
function updateCounterInStorage() {
  if (updateTimeout) return;
  updateTimeout = setTimeout(() => {
    const inc = pendingBlockedIncrement;
    pendingBlockedIncrement = 0;
    
    const catsInc = { ...pendingCategoriesIncrement };
    pendingCategoriesIncrement = { shorts: 0, playables: 0, other: 0 };
    
    const today = new Date().toISOString().split('T')[0];
    
    chrome.storage.local.get({ totalBlocked: 0, blockHistory: {}, blockCategories: { shorts: 0, playables: 0, other: 0 } }, (data) => {
      const newTotal = data.totalBlocked + inc;
      const history = data.blockHistory || {};
      history[today] = (history[today] || 0) + inc;
      
      const categories = data.blockCategories || { shorts: 0, playables: 0, other: 0 };
      categories.shorts = (categories.shorts || 0) + catsInc.shorts;
      categories.playables = (categories.playables || 0) + catsInc.playables;
      categories.other = (categories.other || 0) + catsInc.other;
      
      chrome.storage.local.set({ totalBlocked: newTotal, blockHistory: history, blockCategories: categories }, () => {
        updateTimeout = null;
      });
    });
  }, 1000);
}

// Listen for settings updates from the side panel via shared storage
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local') {
    let updated = false;
    for (const key in changes) {
      if (activeSettings[key] !== undefined) {
        activeSettings[key] = changes[key].newValue;
        updated = true;
      }
    }
    if (updated) {
      applyStylingClasses();
      applyCustomUserCss();
      applyCustomThemeColors();
    }
  }
});

// Listen for message requests from the side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'resetSessionStats') {
    sessionBlockedCount = 0;
    sendResponse({ success: true });
    chrome.runtime.sendMessage({
      action: 'statsUpdated',
      sessionBlocked: 0
    }).catch(() => {});
    return true;
  }
    if (message.action === 'requestSessionStats') {
    sendResponse({ sessionBlocked: sessionBlockedCount });
  }
});

let isDescriptionCollapsedOnScroll = false;

// Auto-expand watch page description panel
function handleDescriptionToggles() {
  if (activeSettings.autoExpandDescription && window.location.pathname.includes('/watch')) {
    const expandButton = document.querySelector('tp-yt-paper-button#expand, ytd-text-inline-expander #expand, #expand-theme, #action-button#expand');
    if (expandButton && expandButton.getAttribute('aria-expanded') !== 'true') {
      expandButton.click();
    }
  }
}

// Scroll listener to auto-collapse description panel
window.addEventListener('scroll', () => {
  if (activeSettings.autoCollapseDescription && window.location.pathname.includes('/watch')) {
    if (window.scrollY > 600) {
      if (!isDescriptionCollapsedOnScroll) {
        const collapseButton = document.querySelector('tp-yt-paper-button#collapse, ytd-text-inline-expander #collapse, #collapse-theme, #action-button#collapse');
        if (collapseButton) {
          collapseButton.click();
          isDescriptionCollapsedOnScroll = true;
        }
      }
    } else {
      isDescriptionCollapsedOnScroll = false;
    }
  }
});

// Apply dynamic user stylesheet
function applyCustomUserCss() {
  let styleEl = document.getElementById('yt-custom-css');
  if (activeSettings.customUserCss) {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'yt-custom-css';
      document.documentElement.appendChild(styleEl);
    }
    styleEl.textContent = activeSettings.customUserCss;
  } else {
    if (styleEl) {
      styleEl.remove();
    }
  }
}

// Automatically click theater mode size button
function handleAutoTheaterMode() {
  if (activeSettings.autoTheaterMode && window.location.pathname.includes('/watch')) {
    const watchApp = document.querySelector('ytd-watch-flexy');
    if (watchApp && !watchApp.hasAttribute('theater') && !watchApp.hasAttribute('fullscreen')) {
      const theaterBtn = document.querySelector('button.ytp-size-button');
      if (theaterBtn) {
        theaterBtn.click();
      }
    }
  }
}

// Auto-unmute watch page video
function handleAutoUnmute() {
  if (activeSettings.autoUnmute && window.location.pathname.includes('/watch')) {
    const video = document.querySelector('video.html5-main-video');
    if (video && video.muted) {
      const muteBtn = document.querySelector('button.ytp-mute-button');
      if (muteBtn) {
        muteBtn.click();
      }
    }
  }
}

// Auto-quality selector helper
function handleAutoQuality() {
  if (activeSettings.autoMaxQuality && window.location.pathname.includes('/watch')) {
    const player = document.querySelector('.html5-video-player');
    if (player && typeof player.getAvailableQualityLevels === 'function') {
      const levels = player.getAvailableQualityLevels();
      if (levels && levels.length > 0) {
        const highestQuality = levels[0];
        if (player.getPlaybackQuality() !== highestQuality) {
          player.setPlaybackQualityRange(highestQuality);
        }
      }
    }
  }
}

// Inject custom accent colors variables to override styling stylesheet
function applyCustomThemeColors() {
  let styleEl = document.getElementById('yt-custom-theme-colors');
  if (activeSettings.customPrimaryColor || activeSettings.customSecondaryColor) {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'yt-custom-theme-colors';
      document.documentElement.appendChild(styleEl);
    }
    styleEl.textContent = `
      :root, [data-yt-theme] {
        --accent-primary: ${activeSettings.customPrimaryColor || '#ff0055'} !important;
        --accent-secondary: ${activeSettings.customSecondaryColor || '#00f2fe'} !important;
      }
    `;
  } else {
    if (styleEl) {
      styleEl.remove();
    }
  }
}

// Run
init();
