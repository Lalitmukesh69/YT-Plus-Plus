/**
 * @fileoverview Control Panel sidebar controller orchestrating UI switches,
 * numerical ticker animations, and settings syncing routines.
 */

/* ==========================================================================
   YT++ Sidebar Script (Runs in Chrome Native Side Panel)
   ========================================================================== */

const TOGGLE_IDS = [
  'hideSidebarShorts',
  'hideHomeShorts',
  'hideSubscriptionShorts',
  'hideSearchShorts',
  'hideRecommendedShorts',
  'hidePlayables',
  'redirectShorts',
  'strictMode',
  'enableDebugLogs',
  'hideSurveys',
  'hideMerchandise'
];

let currentTheme = 'cyberpunk';
let currentSessionCount = 0;
let currentLifetimeCount = 0;


  // Keyword filter logic
  chrome.storage.local.get({ blockedKeywords: [] }, (data) => {
    renderKeywords(data.blockedKeywords);
  });

  const keywordInput = document.getElementById('keyword-input');
  const addKeywordBtn = document.getElementById('add-keyword-btn');

  if (addKeywordBtn && keywordInput) {
    const handleAdd = () => {
      const kw = keywordInput.value.trim();
      if (kw) {
        chrome.storage.local.get({ blockedKeywords: [] }, (data) => {
          if (!data.blockedKeywords.includes(kw)) {
            const updated = [...data.blockedKeywords, kw];
            chrome.storage.local.set({ blockedKeywords: updated }, () => {
              renderKeywords(updated);
              keywordInput.value = '';
            });
          }
        });
      }
    };
    addKeywordBtn.addEventListener('click', handleAdd);
    keywordInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleAdd();
    });
  }

  function renderKeywords(keywords) {
    const list = document.getElementById('keywords-list');
    if (!list) return;
    list.innerHTML = '';
    keywords.forEach(kw => {
      const tag = document.createElement('span');
      tag.className = 'keyword-tag';
      tag.innerHTML = `${kw} <span class="remove-tag" data-kw="${kw}">&times;</span>`;
      list.appendChild(tag);
    });
    
    document.querySelectorAll('.remove-tag').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const kwToRemove = e.target.getAttribute('data-kw');
        chrome.storage.local.get({ blockedKeywords: [] }, (data) => {
          const updated = data.blockedKeywords.filter(k => k !== kwToRemove);
          chrome.storage.local.set({ blockedKeywords: updated }, () => {
            renderKeywords(updated);
          });
        });
      });
    });
  }


  // Backup and Restore settings logic
  const exportBtn = document.getElementById('export-settings-btn');
  const importBtn = document.getElementById('import-settings-btn');
  const importFileInput = document.getElementById('import-file-input');

  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      chrome.storage.local.get(null, (settings) => {
        const blob = new Blob([JSON.stringify(settings, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'yt-plus-plus-settings.json';
        a.click();
        URL.revokeObjectURL(url);
      });
    });
  }

  if (importBtn && importFileInput) {
    importBtn.addEventListener('click', () => {
      importFileInput.click();
    });
    importFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const settings = JSON.parse(event.target.result);
          chrome.storage.local.set(settings, () => {
            alert('Settings restored successfully! Reloading...');
            window.location.reload();
          });
        } catch (err) {
          alert('Invalid settings file format.');
        }
      };
      reader.readAsText(file);
    });
  }

// Initialize
function init() {
  // Load settings from storage
  chrome.storage.local.get(null, (settings) => {
    // 1. Set Checkboxes
    TOGGLE_IDS.forEach(id => {
      const checkbox = document.getElementById(id);
      if (checkbox && settings[id] !== undefined) {
        checkbox.checked = settings[id];
      }
    });

    // 2. Set Active Theme
    if (settings.theme) {
      setTheme(settings.theme);
    }

    // 3. Set Lifetime Stats
    if (settings.totalBlocked !== undefined) {
      currentLifetimeCount = settings.totalBlocked;
      document.getElementById('lifetime-count').textContent = currentLifetimeCount;
    }

    // 4. Load stats for the currently active tab
    updateStatsForActiveTab();
  });

  
  const resetBtn = document.getElementById('reset-stats-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to reset all blocked statistics?')) {
        chrome.storage.local.set({ totalBlocked: 0 }, () => {
          currentLifetimeCount = 0;
          document.getElementById('lifetime-count').textContent = '0';
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0] && tabs[0].id) {
              chrome.tabs.sendMessage(tabs[0].id, { action: 'resetSessionStats' }).catch(() => {});
            }
          });
        });
      }
    });
  }

  // Setup Event Listeners
  setupListeners();
}

// Setup side panel listeners
function setupListeners() {
  // 1. Listen for toggle changes and save
  TOGGLE_IDS.forEach(id => {
    const checkbox = document.getElementById(id);
    if (checkbox) {
      checkbox.addEventListener('change', () => {
        saveSettings();
      });
    }
  });

  // 2. Theme select buttons
  const themeBtns = document.querySelectorAll('.theme-btn');
  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const theme = btn.getAttribute('data-theme');
      setTheme(theme);
      saveSettings();
    });
  });

  // 3. Listen for tab switches and page loads to sync stats
  chrome.tabs.onActivated.addListener(updateStatsForActiveTab);
  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === 'complete' || changeInfo.url) {
      updateStatsForActiveTab();
    }
  });

  // 4. Listen for stats updates sent from the content script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'statsUpdated') {
      // Check if message is coming from the currently active tab
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && sender.tab && tabs[0].id === sender.tab.id) {
          if (message.sessionBlocked !== undefined && message.sessionBlocked !== currentSessionCount) {
            const prev = currentSessionCount;
            currentSessionCount = message.sessionBlocked;
            animateNumber('session-count', prev, currentSessionCount, 300);
          }
        }
      });
    }
  });

  // 5. Sync settings if updated from another page (like popup)
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName === 'local') {
      if (changes.totalBlocked && changes.totalBlocked.newValue !== undefined) {
        const prevLifetime = currentLifetimeCount;
        currentLifetimeCount = changes.totalBlocked.newValue;
        animateNumber('lifetime-count', prevLifetime, currentLifetimeCount, 300);
      }
      
      TOGGLE_IDS.forEach(id => {
        if (changes[id] && changes[id].newValue !== undefined) {
          const checkbox = document.getElementById(id);
          if (checkbox) {
            checkbox.checked = changes[id].newValue;
          }
        }
      });

      if (changes.theme && changes.theme.newValue !== undefined) {
        setTheme(changes.theme.newValue);
      }
    }
  });
}

// Set side panel visual theme
/**
 * Applies a visual theme class to the document body container.
 * @param {string} themeName - Theme key name.
 */
function setTheme(themeName) {
  currentTheme = themeName;
  const body = document.body;
  body.className = '';
  body.classList.add(`theme-${themeName}`);

  const themeBtns = document.querySelectorAll('.theme-btn');
  themeBtns.forEach(btn => {
    if (btn.getAttribute('data-theme') === themeName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

// Save all UI toggles to storage
function saveSettings() {
  const settings = {
    theme: currentTheme
  };

  TOGGLE_IDS.forEach(id => {
    const checkbox = document.getElementById(id);
    if (checkbox) {
      settings[id] = checkbox.checked;
    }
  });

  chrome.storage.local.set(settings);
}

// Fetch session stats from the active YouTube tab
function updateStatsForActiveTab() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].id && tabs[0].url && tabs[0].url.includes('youtube.com')) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'requestSessionStats' }, (response) => {
        if (chrome.runtime.lastError) {
          // Content script not loaded yet or connection error
          setSessionCount(0);
          return;
        }
        if (response && response.sessionBlocked !== undefined) {
          setSessionCount(response.sessionBlocked);
        } else {
          setSessionCount(0);
        }
      });
    } else {
      setSessionCount(0);
    }
  });
}

function setSessionCount(val) {
  const prev = currentSessionCount;
  currentSessionCount = val;
  animateNumber('session-count', prev, currentSessionCount, 300);
}

// Digit animation helper
/**
 * Performs a cubic transition animation on dynamic numeric tickers.
 * @param {string} elementId - Target DOM node identifier.
 * @param {number} start - Beginning counter digit.
 * @param {number} end - Destination counter digit.
 * @param {number} duration - Time duration in milliseconds.
 */
function animateNumber(elementId, start, end, duration) {
  const obj = document.getElementById(elementId);
  if (!obj) return;
  if (start === end) {
    obj.textContent = end;
    return;
  }
  
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    if (elapsed >= duration) {
      obj.textContent = end;
      return;
    }
    
    const progress = elapsed / duration;
    const ease = progress * (2 - progress); // Ease out quad
    const value = Math.round(start + (end - start) * ease);
    
    obj.textContent = value;
    requestAnimationFrame(update);
  }
  
  requestAnimationFrame(update);
}

// Load
document.addEventListener('DOMContentLoaded', init);
