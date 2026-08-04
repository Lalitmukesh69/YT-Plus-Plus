# Firefox Porting Guide

To port YT++ to Firefox, follow these changes:

1. **Manifest Mapping:**
   - Change `side_panel` to `sidebar_action`.
   - Update permissions from `sidePanel` to `sidebarAction`.

2. **API Interceptor:**
   - Adapt `chrome.sidePanel` to browser action fallback methods.
