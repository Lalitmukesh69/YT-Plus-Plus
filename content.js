/**
 * @fileoverview Content script running in the YouTube tab context.
 * Utilizes MutationObserver to actively filter out layout nodes.
 */

/* ==========================================================================
   YT++ Content Script (Runs on youtube.com)
   ========================================================================== */


const SELECTORS = {
  sidebar: 'ytd-guide-entry-renderer:not([data-yt-blocked]), ytd-mini-guide-entry-renderer:not([data-yt-blocked]), ytd-guide-entry-renderer:has(a[href*="/shorts"]):not([data-yt-blocked]), ytd-mini-guide-entry-renderer:has(a[href*="/shorts"]):not([data-yt-blocked])',
  home: 'ytd-rich-section-renderer:not([data-yt-blocked]), ytd-rich-shelf-renderer:not([data-yt-blocked]), ytd-reel-shelf-renderer:not([data-yt-blocked])',
  subscriptions: 'ytd-grid-video-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked]), ytd-rich-item-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked])',
  search: 'ytd-reel-shelf-renderer:not([data-yt-blocked]), ytd-video-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked])',
  recommended: 'ytd-compact-video-renderer:has(a[href*="/shorts/"]):not([data-yt-blocked]), ytd-reel-shelf-renderer:not([data-yt-blocked])',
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
  strictMode: false,
  enableDebugLogs: false,
  hideSurveys: true,
  hideMerchandise: true,
  blockedKeywords: [],
  totalBlocked: 0
};

let sessionBlockedCount = 0;
let pendingBlockedIncrement = 0;
let updateTimeout = null;

// Initialize
function init() {
  chrome.storage.local.get(null, (settings) => {
    // Merge defaults
    activeSettings = { ...activeSettings, ...settings };
    
    // Apply styling classes to HTML
    applyStylingClasses();
    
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
        window.location.replace(`https://www.youtube.com/watch?v=${videoId}${window.location.search}`);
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
    observer.observe(document.body, activeSettings.strictMode ? { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'is-shorts'] } : { childList: true, subtree: true });
    setTimeout(scanAndCountBlocked, 500);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      observer.observe(document.body, activeSettings.strictMode ? { childList: true, subtree: true, attributes: true, attributeFilter: ['href', 'is-shorts'] } : { childList: true, subtree: true });
      setTimeout(scanAndCountBlocked, 500);
    });
  }
}

// Scan elements and update block counts
/**
 * Scans the active viewport containers for blacklisted nodes and increments counters.
 */
function scanAndCountBlocked() {
  let newlyBlocked = 0;
  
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
    });
  }

  if (newlyBlocked > 0) {
    sessionBlockedCount += newlyBlocked;
    pendingBlockedIncrement += newlyBlocked;
    updateCounterInStorage();
    
    // Broadcast stats update to side panel
    chrome.runtime.sendMessage({
      action: 'statsUpdated',
      sessionBlocked: sessionBlockedCount
    }).catch(() => { /* ignore */ });
  }
}

// Debounce local storage increments to optimize performance
function updateCounterInStorage() {
  if (updateTimeout) return;
  updateTimeout = setTimeout(() => {
    const inc = pendingBlockedIncrement;
    pendingBlockedIncrement = 0;
    
    chrome.storage.local.get({ totalBlocked: 0 }, (data) => {
      const newTotal = data.totalBlocked + inc;
      chrome.storage.local.set({ totalBlocked: newTotal }, () => {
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

// Run
init();
