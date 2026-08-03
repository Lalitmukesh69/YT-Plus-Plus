# YT++ (Slop Stopper)

<p align="center">
  <img src="icons/icon.svg" alt="YT++ Logo" width="128" height="128" />
</p>

<p align="center">
  <strong>Reclaim your attention span. Remove YouTube Shorts ("slop") and Playables games, and take control with a premium, customizable native side panel.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Manifest-V3-brightgreen.svg" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Platform-Chrome%20%7C%20Brave%20%7C%20Edge-blue.svg" alt="Platforms" />
  <img src="https://img.shields.io/badge/Style-Vanilla%20CSS-ff69b4.svg" alt="Vanilla CSS" />
  <img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License" />
</p>

---

## Features

### Complete Slop Blocking
*   **Sidebar Links:** Removes the "Shorts" menu tab from the left sidebar nav panels (both expanded and mini collapsable views).
*   **Home Grid shelves:** Completely blocks "Shorts" carousel shelves from showing in your primary home feed grid.
*   **Subscriptions Feed:** Keeps your creator subscriptions clean by removing all Shorts shelves.
*   **Search Results:** Automatically filters out Shorts carousels and vertical video rows from your search queries.
*   **Recommended List:** Filters recommendations next to the video player to keep you focused.
*   **YouTube Playables:** Blocks the new "YouTube Playables" instant-games shelf on your homepage.

### Auto-Redirect to Standard Watcher
If you manually navigate or click a direct link to a Short (e.g., `youtube.com/shorts/VIDEO_ID`), YT++ intercepts the load and translates it into a standard YouTube player layout (`youtube.com/watch?v=VIDEO_ID`). 

### Premium Control Side Panel
Open the native browser side panel by clicking the **YT++ extension icon** to customize settings:
*   **Granular Toggles:** Turn individual blockers on and off in real-time.
*   **Tab-Based Counter:** Observe how many Shorts/Playables have been blocked in your current browser tab in real-time, accompanied by your lifetime block counter.
*   **Stunning Fluid UI:** Designed using frosted glassmorphic containers, custom glow indicators, and sleek switches that adapt to any size.

---

## Theme Presets

YT++ comes with **four pre-built visual themes** for the side panel dashboard, letting you customize your look:

| Theme | Color Palette | Description |
| :--- | :--- | :--- |
| **Cyberpunk Red** | Crimson Glow, Neon Cyan, Midnight Base | Glowing neon elements styled on a futuristic dark grid backdrop. |
| **Midnight Violet** | Electric Pink, Royal Indigo, Violet Glow | High-contrast neon-pink borders over a deep midnight sky layout. |
| **Ice Glass** | Cyan Gradient, Frosted White, Subtle Blur | Frosted glassmorphism pane styled with subtle shadows. |
| **Midnight Gold** | Obsidian base, Luxury Gold, Amber Glow | Sleek, metallic golden borders and glowing switches on a polished obsidian background. |

---

## Installation

Since this is a custom developer tool, you can load it as an **Unpacked Developer Extension**:

1.  **Clone or Download** this repository to your local computer.
2.  Open your browser (Google Chrome, Brave, Microsoft Edge, or any Chromium browser).
3.  Navigate to the extensions settings:
    *   Type `chrome://extensions/` in the URL bar and press Enter.
4.  In the top-right corner of the Extensions page, toggle the **Developer mode** switch to **ON**.
5.  Click the **Load unpacked** button in the top-left corner.
6.  Select the folder containing this repository (the folder with `manifest.json`).
7.  Pin the **YT++ (Slop Stopper)** icon to your browser toolbar!

---

## Technical Design

This extension is built to run with **zero screen flicker** and **minimum CPU usage**:

```mermaid
graph TD
    A[YouTube Web Page] <-->|DOM Changes| B(MutationObserver in content.js)
    B -->|Checks Links & Text Content| C{Is it Slop?}
    C -->|Yes| D[Apply .yt-blocked-sidebar-item / .yt-blocked-home-item]
    D -->|Immediate Hiding| E[content.css display: none]
    D -->|Increment Stats| F(Broadcast statsUpdated Message)
    F -->|chrome.runtime.onMessage| G[sidebar.js inside Side Panel]
    G -->|Shared Storage| H[chrome.storage.local]
    H -.->|Reacts to Switch Toggles| A
```

*   **Flicker-Free Hiding:** We do not delete nodes using JavaScript (which breaks YouTube's Polymer Virtual DOM and throws errors). Instead, we mark nodes and let the browser engine hide them natively using CSS (`display: none !important`).
*   **Robust Text Fallback:** In addition to matching selector attributes, the script inspects DOM text content. If YouTube changes class names or routes, our text scanner will still detect elements containing the word "Shorts" or "Playables" and clean them.
*   **Direct Syncing:** Toggling options in the side panel writes values directly to shared extension local storage (`chrome.storage.local`). The content script listens for changes (`chrome.storage.onChanged`) and applies changes instantly without message lags.
*   **Throttled API Writes:** Blocked count statistics are debounced in the content script before being written to Chrome Storage. This ensures we never hit browser rate-limits during heavy scrolling.

---

## Open Issues & Contribution Roadmap

We welcome open-source contributions! Here are 10 open issues and feature ideas that developers can build on top of YT++:

### 1. Port to Firefox Sidebars (Cross-Browser Compatibility)
*   **Objective:** Port the Chrome-specific `chrome.sidePanel` API to Firefox's `sidebar_action` API.
*   **Details:** Modify `manifest.json` keys and implement conditional API checking in `background.js` and `sidebar.js` so that Firefox users can load and open the control panel natively in their browser's sidebar.

### 2. Support YouTube Music (music.youtube.com)
*   **Objective:** Extend the blockers to YouTube Music.
*   **Details:** Update `matches` in `manifest.json` to inject content scripts into `https://music.youtube.com/*` and add selectors to hide recommended Shorts grids/shelves from the music homepage.

### 3. Custom Keyword Filter Blocklist
*   **Objective:** Allow users to block video cards containing specific keywords in their titles.
*   **Details:** Add a text input in the settings panel that saves custom terms to storage. The content script should scan home screen title selectors and hide any video matches (e.g. hiding "reaction", "unboxing", or clickbait keywords).

### 4. Analytics Charts in Side Panel
*   **Objective:** Visualize blocking history over time.
*   **Details:** Create a weekly stats panel with simple SVG bar charts or donut charts in the side panel showing the number of Shorts/Playables blocked per day.

### 5. Keyboard Shortcuts Support
*   **Objective:** Open and close the side panel using keyboard shortcuts.
*   **Details:** Configure a default command (e.g., `Ctrl+Shift+Y` or `Alt+Y`) inside `manifest.json` under `"commands"`, and add a listener in `background.js` to toggle the side panel when the shortcut is pressed.

### 6. Channel Whitelist Exception
*   **Objective:** Allow Shorts to be visible on specifically whitelisted channel pages.
*   **Details:** Add a whitelist array to settings. If the user is browsing `youtube.com/@ChannelName` and the channel is whitelisted, bypass the hiding rules so they can view that creator's short-form videos.

### 7. Prevent Shorts Autoplay Recommendations
*   **Objective:** Intercept "Up Next" auto-advancements pointing to Shorts.
*   **Details:** Intercept the upcoming autoplay video parameters on the watch page. If the next video in queue is identified as a Short, skip it and load the next standard video link.

### 8. Custom Theme Creator
*   **Objective:** Enable users to configure custom sidebar colors.
*   **Details:** Add a "Theme Builder" section in the side panel with custom color pickers. Save the primary, secondary, and background hex codes in local storage and load them dynamically using CSS custom properties.

### 9. Block Promotional Surveys & Ad Shelves
*   **Objective:** Filter out non-video promotional widgets on YouTube homepage.
*   **Details:** Broaden the DOM observer in `content.js` to look for survey grids, products/shopping containers, and YouTube Premium marketing cards, then hide them.

### 10. Cloud Settings Syncing
*   **Objective:** Sync settings and block counters across user devices.
*   **Details:** Shift storage mechanisms from `chrome.storage.local` to `chrome.storage.sync` for settings toggles, adding fallback handling for storage size limitations.
