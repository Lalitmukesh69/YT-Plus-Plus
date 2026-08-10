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
  'enableDebugLogs',
  'hideSurveys',
  'hideMerchandise',
  'keywordCaseSensitive',
  'keywordRegex',
  'hideComments',
  'hideLiveChat',
  'hideEndScreens',
  'hideInfoCards',
  'autoExpandDescription',
  'autoCollapseDescription',
  'hideCommunityPosts',
  'hideMixesPlaylists',
  'hideMoviesStore',
  'hideBreakingNews',
  'searchOnlyMode',
  'autoTheaterMode',
  'hideDonations',
  'hideThumbnailMetrics',
  'hidePlayerProgress',
  'hideJoinButtons',
  'hidePremiumUpsells',
  'hideNotificationBell',
  'hideCreateIcon',
  'hideVoiceSearch',
  'hideYoutubeKids',
  'hideEndScreenChannelLogo',
  'autoUnmute',
  'autoMaxQuality',
  'hideShoppingShelf',
  'hideProfileAvatar',
  'useCloudSync',
  'hideAutoplayQueue',
  'hideSponsoredAds',
  'hidePeopleAlsoSearchFor',
  'mobileLayoutEmulation',
  'audioOnlyMode',
  'enablePrivacyRedirect',
  'hideProductOverlays'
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


  // Channel filter logic
  chrome.storage.local.get({ blockedChannels: [] }, (data) => {
    renderChannels(data.blockedChannels || []);
  });

  const channelInput = document.getElementById('channel-input');
  const addChannelBtn = document.getElementById('add-channel-btn');

  if (addChannelBtn && channelInput) {
    const handleAddChannel = () => {
      const ch = channelInput.value.trim();
      if (ch) {
        chrome.storage.local.get({ blockedChannels: [] }, (data) => {
          const current = data.blockedChannels || [];
          if (!current.includes(ch)) {
            const updated = [...current, ch];
            chrome.storage.local.set({ blockedChannels: updated }, () => {
              renderChannels(updated);
              channelInput.value = '';
            });
          }
        });
      }
    };
    addChannelBtn.addEventListener('click', handleAddChannel);
    channelInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleAddChannel();
    });
  }

  function renderChannels(channels) {
    const list = document.getElementById('channels-list');
    if (!list) return;
    list.innerHTML = '';
    channels.forEach(ch => {
      const tag = document.createElement('span');
      tag.className = 'keyword-tag';
      tag.innerHTML = `${ch} <span class="remove-channel-tag" data-ch="${ch}">&times;</span>`;
      list.appendChild(tag);
    });
    
    list.querySelectorAll('.remove-channel-tag').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const chToRemove = e.target.getAttribute('data-ch');
        chrome.storage.local.get({ blockedChannels: [] }, (data) => {
          const current = data.blockedChannels || [];
          const updated = current.filter(c => c !== chToRemove);
          chrome.storage.local.set({ blockedChannels: updated }, () => {
            renderChannels(updated);
          });
        });
      });
    });
  }


  // Channel Whitelist logic
  chrome.storage.local.get({ whitelistedChannels: [] }, (data) => {
    renderWhitelist(data.whitelistedChannels || []);
  });

  const whitelistInput = document.getElementById('whitelist-input');
  const addWhitelistBtn = document.getElementById('add-whitelist-btn');

  if (addWhitelistBtn && whitelistInput) {
    const handleAddWhitelist = () => {
      const ch = whitelistInput.value.trim();
      if (ch) {
        chrome.storage.local.get({ whitelistedChannels: [] }, (data) => {
          const current = data.whitelistedChannels || [];
          if (!current.includes(ch)) {
            const updated = [...current, ch];
            chrome.storage.local.set({ whitelistedChannels: updated }, () => {
              renderWhitelist(updated);
              whitelistInput.value = '';
            });
          }
        });
      }
    };
    addWhitelistBtn.addEventListener('click', handleAddWhitelist);
    whitelistInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleAddWhitelist();
    });
  }

  function renderWhitelist(channels) {
    const list = document.getElementById('whitelist-list');
    if (!list) return;
    list.innerHTML = '';
    channels.forEach(ch => {
      const tag = document.createElement('span');
      tag.className = 'keyword-tag';
      tag.innerHTML = `${ch} <span class="remove-whitelist-tag" data-ch="${ch}">&times;</span>`;
      list.appendChild(tag);
    });
    
    list.querySelectorAll('.remove-whitelist-tag').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const chToRemove = e.target.getAttribute('data-ch');
        chrome.storage.local.get({ whitelistedChannels: [] }, (data) => {
          const current = data.whitelistedChannels || [];
          const updated = current.filter(c => c !== chToRemove);
          chrome.storage.local.set({ whitelistedChannels: updated }, () => {
            renderWhitelist(updated);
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

    // Set Redirect Target Selection
    if (settings.redirectTarget) {
      const select = document.getElementById('redirectTarget');
      if (select) {
        select.value = settings.redirectTarget;
      }
    }

    // Set Playback Speed Selection
    if (settings.playbackSpeed) {
      const select = document.getElementById('playbackSpeed');
      if (select) {
        select.value = settings.playbackSpeed;
      }
    }

    // Set Custom CSS textarea
    if (settings.customUserCss !== undefined) {
      const textarea = document.getElementById('customUserCss');
      if (textarea) {
        textarea.value = settings.customUserCss;
      }
    }

    // Set custom accent colors pickers values
    if (settings.customPrimaryColor) {
      const picker = document.getElementById('theme-primary-color');
      if (picker) picker.value = settings.customPrimaryColor;
    }
    if (settings.customSecondaryColor) {
      const picker = document.getElementById('theme-secondary-color');
      if (picker) picker.value = settings.customSecondaryColor;
    }
    applyCustomThemeRGB(settings.customPrimaryColor, settings.customSecondaryColor);

    // Load blocked items log
    renderBlockedItemsLog();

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
  
  // Load Keyboard Shortcuts dynamically
  updateKeyboardShortcuts();

  // Draw last 7 days bar chart and categories donut chart dynamically
  drawBarChart();
  drawDonutChart();
  window.addEventListener('resize', () => {
    drawBarChart();
    drawDonutChart();
  });

  // Start Pomodoro Focus status checker
  startPomodoroTicker();

  // Populate profiles select options
  loadProfilesList();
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

  // Listen for redirect target changes
  const redirectTargetSelect = document.getElementById('redirectTarget');
  if (redirectTargetSelect) {
    redirectTargetSelect.addEventListener('change', () => {
      saveSettings();
    });
  }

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
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0] && sender.tab && tabs[0].id === sender.tab.id) {
          if (message.sessionBlocked !== undefined && message.sessionBlocked !== currentSessionCount) {
            const prev = currentSessionCount;
            currentSessionCount = message.sessionBlocked;
            animateNumber('session-count', prev, currentSessionCount, 300);
          }
        }
      });
    } else if (message.action === 'benchmarkUpdated' && message.benchmarkTime !== undefined) {
      const span = document.getElementById('benchmark-time');
      if (span) {
        span.textContent = `${message.benchmarkTime.toFixed(2)}ms`;
      }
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

      if (changes.blockHistory || (changes.totalBlocked && changes.totalBlocked.newValue !== undefined)) {
        drawBarChart();
      }

      if (changes.blockCategories) {
        drawDonutChart();
      }

      if (changes.blockedItemsLog) {
        renderBlockedItemsLog();
      }

      if (changes.customPrimaryColor || changes.customSecondaryColor) {
        const prim = (changes.customPrimaryColor ? changes.customPrimaryColor.newValue : null) || document.getElementById('theme-primary-color')?.value;
        const sec = (changes.customSecondaryColor ? changes.customSecondaryColor.newValue : null) || document.getElementById('theme-secondary-color')?.value;
        applyCustomThemeRGB(prim, sec);
      }
      
      TOGGLE_IDS.forEach(id => {
        if (changes[id] && changes[id].newValue !== undefined) {
          const checkbox = document.getElementById(id);
          if (checkbox) {
            checkbox.checked = changes[id].newValue;
          }
        }
      });

      if (changes.redirectTarget && changes.redirectTarget.newValue !== undefined) {
        const select = document.getElementById('redirectTarget');
        if (select) {
          select.value = changes.redirectTarget.newValue;
        }
      }

      if (changes.theme && changes.theme.newValue !== undefined) {
        setTheme(changes.theme.newValue);
      }
    }
  });

  // Pomodoro timer start/stop button binding
  const pomodoroBtn = document.getElementById('pomodoro-btn');
  if (pomodoroBtn) {
    pomodoroBtn.addEventListener('click', () => {
      chrome.storage.local.get({ pomodoroActive: false }, (data) => {
        if (data.pomodoroActive) {
          chrome.storage.local.set({ pomodoroActive: false, pomodoroEndTime: 0, searchOnlyMode: false }, () => {
            checkPomodoroStatus();
          });
        } else {
          const durationInput = document.getElementById('pomodoro-duration');
          const minutes = parseInt(durationInput?.value || '25', 10);
          const endTime = Date.now() + minutes * 60 * 1000;
          chrome.storage.local.set({ pomodoroActive: true, pomodoroEndTime: endTime, searchOnlyMode: true }, () => {
            startPomodoroTicker();
          });
        }
      });
    });
  }

  // Custom User CSS Save button binding
  const saveCssBtn = document.getElementById('save-css-btn');
  if (saveCssBtn) {
    saveCssBtn.addEventListener('click', () => {
      const textarea = document.getElementById('customUserCss');
      const cssValue = textarea ? textarea.value : '';
      chrome.storage.local.set({ customUserCss: cssValue }, () => {
        const prevText = saveCssBtn.textContent;
        saveCssBtn.textContent = 'Saved!';
        saveCssBtn.style.backgroundColor = '#10b981';
        setTimeout(() => {
          saveCssBtn.textContent = prevText;
          saveCssBtn.style.backgroundColor = '';
        }, 1500);
      });
    });
  }

  // Profiles management listeners
  const profileSelect = document.getElementById('profile-select');
  const deleteProfileBtn = document.getElementById('delete-profile-btn');
  const saveProfileBtn = document.getElementById('save-profile-btn');
  const newProfileNameInput = document.getElementById('new-profile-name');

  if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
      const name = newProfileNameInput?.value.trim();
      if (!name) {
        alert('Please enter a profile name.');
        return;
      }
      if (name === 'default') {
        alert('Cannot overwrite "default" profile.');
        return;
      }

      chrome.storage.local.get(null, (settings) => {
        const config = { theme: currentTheme };
        TOGGLE_IDS.forEach(id => {
          const checkbox = document.getElementById(id);
          if (checkbox) config[id] = checkbox.checked;
        });
        const redirectTargetSelect = document.getElementById('redirectTarget');
        if (redirectTargetSelect) config.redirectTarget = redirectTargetSelect.value;
        config.customUserCss = document.getElementById('customUserCss')?.value || '';

        const profiles = settings.customProfiles || {};
        profiles[name] = config;

        chrome.storage.local.set({ customProfiles: profiles }, () => {
          alert(`Profile "${name}" saved!`);
          if (newProfileNameInput) newProfileNameInput.value = '';
          loadProfilesList();
        });
      });
    });
  }

  if (deleteProfileBtn && profileSelect) {
    deleteProfileBtn.addEventListener('click', () => {
      const selected = profileSelect.value;
      if (selected === 'default') {
        alert('Cannot delete the default profile.');
        return;
      }
      if (confirm(`Are you sure you want to delete profile "${selected}"?`)) {
        chrome.storage.local.get({ customProfiles: {} }, (data) => {
          const profiles = data.customProfiles || {};
          delete profiles[selected];
          chrome.storage.local.set({ customProfiles: profiles }, () => {
            alert(`Profile "${selected}" deleted.`);
            loadProfilesList();
          });
        });
      }
    });
  }

  if (profileSelect) {
    profileSelect.addEventListener('change', () => {
      const selected = profileSelect.value;
      if (selected === 'default') {
        const defaults = {
          theme: 'cyberpunk',
          hideSidebarShorts: false,
          hideHomeShorts: false,
          hideSubscriptionShorts: false,
          hideSearchShorts: false,
          hideRecommendedShorts: false,
          hidePlayables: false,
          redirectShorts: false,
          strictMode: false,
          enableDebugLogs: false,
          hideSurveys: true,
          hideMerchandise: true,
          keywordCaseSensitive: false,
          keywordRegex: false,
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
          customUserCss: '',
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
          hideShoppingShelf: false
        };
        chrome.storage.local.set(defaults, () => {
          window.location.reload();
        });
      } else {
        chrome.storage.local.get({ customProfiles: {} }, (data) => {
          const profiles = data.customProfiles || {};
          const config = profiles[selected];
          if (config) {
            chrome.storage.local.set(config, () => {
              window.location.reload();
            });
          }
        });
      }
    });
  }

  // Separate Blocklist-Only Import/Export
  const exportBlocklistBtn = document.getElementById('export-blocklist-btn');
  const importBlocklistBtn = document.getElementById('import-blocklist-btn');
  const importBlocklistInput = document.getElementById('import-blocklist-input');

  if (exportBlocklistBtn) {
    exportBlocklistBtn.addEventListener('click', () => {
      chrome.storage.local.get({ blockedKeywords: [], blockedChannels: [], whitelistedChannels: [] }, (data) => {
        const payload = {
          blockedKeywords: data.blockedKeywords || [],
          blockedChannels: data.blockedChannels || [],
          whitelistedChannels: data.whitelistedChannels || []
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'yt-plus-plus-blocklist.json';
        a.click();
        URL.revokeObjectURL(url);
      });
    });
  }

  if (importBlocklistBtn && importBlocklistInput) {
    importBlocklistBtn.addEventListener('click', () => {
      importBlocklistInput.click();
    });
    importBlocklistInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target.result);
          if (parsed.blockedKeywords || parsed.blockedChannels || parsed.whitelistedChannels) {
            const updates = {};
            if (parsed.blockedKeywords) updates.blockedKeywords = parsed.blockedKeywords;
            if (parsed.blockedChannels) updates.blockedChannels = parsed.blockedChannels;
            if (parsed.whitelistedChannels) updates.whitelistedChannels = parsed.whitelistedChannels;
            
            chrome.storage.local.set(updates, () => {
              alert('Blocklist imported successfully! Reloading lists...');
              window.location.reload();
            });
          } else {
            alert('Invalid blocklist file: missing expected filter keys.');
          }
        } catch (err) {
          alert('Invalid JSON blocklist file format.');
        }
      };
      reader.readAsText(file);
    });
  }

  // Custom RGB Accent Colors Builder bindings
  const primaryColorPicker = document.getElementById('theme-primary-color');
  const secondaryColorPicker = document.getElementById('theme-secondary-color');
  
  const updateCustomColors = () => {
    const prim = primaryColorPicker?.value || '#ff0055';
    const sec = secondaryColorPicker?.value || '#00f2fe';
    chrome.storage.local.set({ customPrimaryColor: prim, customSecondaryColor: sec }, () => {
      applyCustomThemeRGB(prim, sec);
    });
  };

  primaryColorPicker?.addEventListener('input', updateCustomColors);
  secondaryColorPicker?.addEventListener('input', updateCustomColors);

  // Playback Speed preset event listener
  const speedSelect = document.getElementById('playbackSpeed');
  if (speedSelect) {
    speedSelect.addEventListener('change', () => {
      chrome.storage.local.set({ playbackSpeed: speedSelect.value });
    });
  }
}

// Apply custom primary and secondary RGB variables dynamically in sidebar
function applyCustomThemeRGB(prim, sec) {
  let styleEl = document.getElementById('sidebar-custom-theme-colors');
  if (prim || sec) {
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'sidebar-custom-theme-colors';
      document.documentElement.appendChild(styleEl);
    }
    styleEl.textContent = `
      :root {
        --accent-primary: ${prim || '#ff0055'} !important;
        --accent-secondary: ${sec || '#00f2fe'} !important;
      }
    `;
  } else {
    if (styleEl) {
      styleEl.remove();
    }
  }
}

// Set side panel visual theme
/**
 * Applies a visual theme class to the document body container.
 * @param {string} themeName - Theme key name.
 */
const systemThemeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

function applySystemTheme(e) {
  if (currentTheme === 'system') {
    const body = document.body;
    body.className = '';
    body.classList.add('theme-system');
    if (e.matches) {
      body.classList.add('theme-cyberpunk');
    } else {
      body.classList.add('theme-glassmorphic');
    }
  }
}

systemThemeMediaQuery.addEventListener('change', applySystemTheme);

function setTheme(themeName) {
  currentTheme = themeName;
  const body = document.body;
  body.className = '';
  body.classList.add(`theme-${themeName}`);

  if (themeName === 'system') {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      body.classList.add('theme-cyberpunk');
    } else {
      body.classList.add('theme-glassmorphic');
    }
  }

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

  const select = document.getElementById('redirectTarget');
  if (select) {
    settings.redirectTarget = select.value;
  }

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

// Fetch and display browser extension keyboard shortcuts
function updateKeyboardShortcuts() {
  if (chrome.commands && chrome.commands.getAll) {
    chrome.commands.getAll((commands) => {
      const openSidebarCmd = commands.find(c => c.name === 'open_sidebar');
      if (openSidebarCmd && openSidebarCmd.shortcut) {
        const kbd = document.getElementById('shortcut-key');
        if (kbd) {
          kbd.textContent = openSidebarCmd.shortcut;
        }
      }
    });
  }
}

// Draw last 7 days bar chart dynamically
function drawBarChart() {
  chrome.storage.local.get({ blockHistory: {} }, (data) => {
    const history = data.blockHistory || {};
    const svg = document.getElementById('bar-chart-svg');
    if (!svg) return;
    svg.innerHTML = '';

    const dates = [];
    const labels = [];
    const counts = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      dates.push(dateStr);
      
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      labels.push(days[d.getDay()]);
      counts.push(history[dateStr] || 0);
    }
    
    const maxVal = Math.max(...counts, 1);
    const svgWidth = svg.clientWidth || 240;
    const svgHeight = 100;
    const paddingLeft = 20;
    const paddingRight = 10;
    const paddingTop = 15;
    const paddingBottom = 20;
    
    const plotWidth = svgWidth - paddingLeft - paddingRight;
    const plotHeight = svgHeight - paddingTop - paddingBottom;
    const barWidth = Math.floor(plotWidth / 7) - 6;
    
    let content = '';
    
    content += `<line x1="${paddingLeft}" y1="${paddingTop}" x2="${svgWidth - paddingRight}" y2="${paddingTop}" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2" />`;
    content += `<line x1="${paddingLeft}" y1="${paddingTop + plotHeight/2}" x2="${svgWidth - paddingRight}" y2="${paddingTop + plotHeight/2}" stroke="rgba(255,255,255,0.05)" stroke-dasharray="2" />`;
    content += `<line x1="${paddingLeft}" y1="${paddingTop + plotHeight}" x2="${svgWidth - paddingRight}" y2="${paddingTop + plotHeight}" stroke="rgba(255,255,255,0.15)" />`;
    
    counts.forEach((val, index) => {
      const x = paddingLeft + index * (plotWidth / 7) + 3;
      const h = (val / maxVal) * plotHeight;
      const y = paddingTop + plotHeight - h;
      
      content += `
        <rect x="${x}" y="${y}" width="${barWidth}" height="${h}" rx="3" fill="url(#barGradient)" filter="url(#barGlow)" opacity="0.9">
          <title>${dates[index]}: ${val} blocked</title>
        </rect>
        <text x="${x + barWidth/2}" y="${svgHeight - 4}" font-size="9" fill="var(--text-muted)" text-anchor="middle" font-family="sans-serif">${labels[index]}</text>
        <text x="${x + barWidth/2}" y="${y - 4}" font-size="8" font-weight="bold" fill="var(--accent-secondary)" text-anchor="middle" font-family="sans-serif" opacity="${val > 0 ? 1 : 0}">${val}</text>
      `;
    });
    
    const defs = `
      <defs>
        <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-primary)" />
          <stop offset="100%" stop-color="var(--accent-secondary)" />
        </linearGradient>
        <filter id="barGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
    `;
    
    svg.innerHTML = defs + content;
  });
}

// Draw dynamic categories donut chart
function drawDonutChart() {
  chrome.storage.local.get({ blockCategories: { shorts: 0, playables: 0, other: 0 } }, (data) => {
    const cats = data.blockCategories || { shorts: 0, playables: 0, other: 0 };
    const svg = document.getElementById('donut-chart-svg');
    if (!svg) return;
    svg.innerHTML = '';

    const s = cats.shorts || 0;
    const p = cats.playables || 0;
    const o = cats.other || 0;
    const total = s + p + o;

    const svgWidth = svg.clientWidth || 240;
    const svgHeight = 120;
    const r = 32;
    const cx = 70;
    const cy = 60;
    const circumference = 2 * Math.PI * r;

    let content = '';

    if (total === 0) {
      content += `
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="12" />
        <text x="${cx}" y="${cy + 4}" font-size="10" fill="var(--text-muted)" text-anchor="middle" font-family="sans-serif">No Data</text>
      `;
    } else {
      const pS = s / total;
      const pP = p / total;
      const pO = o / total;

      const dS = pS * circumference;
      const dP = pP * circumference;
      const dO = pO * circumference;

      let offset = 0;

      if (dS > 0) {
        content += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-primary)" stroke-width="12" stroke-dasharray="${dS} ${circumference - dS}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" filter="url(#donutGlow)" />`;
        offset += dS;
      }
      
      if (dP > 0) {
        content += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--accent-secondary)" stroke-width="12" stroke-dasharray="${dP} ${circumference - dP}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" filter="url(#donutGlow)" />`;
        offset += dP;
      }

      if (dO > 0) {
        content += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#d4af37" stroke-width="12" stroke-dasharray="${dO} ${circumference - dO}" stroke-dashoffset="${-offset}" transform="rotate(-90 ${cx} ${cy})" filter="url(#donutGlow)" />`;
      }

      content += `
        <circle cx="${cx}" cy="${cy}" r="${r - 6}" fill="var(--bg-color)" />
        <text x="${cx}" y="${cy - 2}" font-size="12" font-weight="900" fill="#ffffff" text-anchor="middle" font-family="sans-serif">${total}</text>
        <text x="${cx}" y="${cy + 10}" font-size="7" fill="var(--text-muted)" text-anchor="middle" font-family="sans-serif" text-transform="uppercase">Total</text>
      `;
    }

    const lx = 145;
    content += `
      <g transform="translate(${lx}, 25)">
        <circle cx="0" cy="5" r="4" fill="var(--accent-primary)" />
        <text x="12" y="9" font-size="9" fill="var(--text-color)" font-family="sans-serif">Shorts: <tspan font-weight="bold">${s}</tspan></text>

        <circle cx="0" cy="23" r="4" fill="var(--accent-secondary)" />
        <text x="12" y="27" font-size="9" fill="var(--text-color)" font-family="sans-serif">Playables: <tspan font-weight="bold">${p}</tspan></text>

        <circle cx="0" cy="41" r="4" fill="#d4af37" />
        <text x="12" y="45" font-size="9" fill="var(--text-color)" font-family="sans-serif">Other: <tspan font-weight="bold">${o}</tspan></text>
      </g>
    `;

    const defs = `
      <defs>
        <filter id="donutGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
    `;

    svg.innerHTML = defs + content;
  });
}

// Pomodoro Focus state management
let pomodoroInterval = null;

function startPomodoroTicker() {
  if (pomodoroInterval) clearInterval(pomodoroInterval);
  pomodoroInterval = setInterval(checkPomodoroStatus, 1000);
  checkPomodoroStatus();
}

function checkPomodoroStatus() {
  chrome.storage.local.get({ pomodoroActive: false, pomodoroEndTime: 0 }, (data) => {
    const btn = document.getElementById('pomodoro-btn');
    const timeDisplay = document.getElementById('pomodoro-time');
    if (!btn || !timeDisplay) return;

    if (data.pomodoroActive) {
      const remaining = data.pomodoroEndTime - Date.now();
      if (remaining <= 0) {
        clearInterval(pomodoroInterval);
        chrome.storage.local.set({ pomodoroActive: false, pomodoroEndTime: 0, searchOnlyMode: false }, () => {
          try {
            const audio = new Audio(chrome.runtime.getURL('assets/notification.mp3'));
            audio.play();
          } catch(e){}
          alert("Focus session complete! Time to take a break.");
          btn.textContent = 'Start Focus';
          timeDisplay.style.display = 'none';
        });
      } else {
        btn.textContent = 'Stop Focus';
        timeDisplay.style.display = 'inline-block';
        const mins = Math.floor(remaining / 60000);
        const secs = Math.floor((remaining % 60000) / 1000);
        timeDisplay.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        
        const searchOnlyCheckbox = document.getElementById('searchOnlyMode');
        if (searchOnlyCheckbox && !searchOnlyCheckbox.checked) {
          searchOnlyCheckbox.checked = true;
          chrome.storage.local.set({ searchOnlyMode: true });
        }
      }
    } else {
      btn.textContent = 'Start Focus';
      timeDisplay.style.display = 'none';
    }
  });
}

// Populate configuration profiles select dropdown options
function loadProfilesList() {
  chrome.storage.local.get({ customProfiles: {} }, (data) => {
    const select = document.getElementById('profile-select');
    if (!select) return;
    
    select.innerHTML = '<option value="default">Default Profile</option>';
    const profiles = data.customProfiles || {};
    for (const name in profiles) {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      select.appendChild(option);
    }
  });
}

// Render real-time blocked items log in sidebar UI
function renderBlockedItemsLog() {
  chrome.storage.local.get({ blockedItemsLog: [] }, (data) => {
    const list = document.getElementById('blocked-items-log');
    if (!list) return;
    list.innerHTML = '';
    const log = data.blockedItemsLog || [];
    if (log.length === 0) {
      list.innerHTML = '<li style="color: var(--text-muted); text-align: center; padding: 10px 0;">No items blocked in this session yet</li>';
      return;
    }
    log.forEach(entry => {
      const li = document.createElement('li');
      li.style.padding = '4px 0';
      li.style.borderBottom = '1px solid rgba(255,255,255,0.02)';
      li.style.whiteSpace = 'nowrap';
      li.style.overflow = 'hidden';
      li.style.textOverflow = 'ellipsis';
      li.textContent = entry;
      list.appendChild(li);
    });
  });
}

// Load
document.addEventListener('DOMContentLoaded', init);
