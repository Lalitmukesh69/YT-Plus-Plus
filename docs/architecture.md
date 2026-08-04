# Technical Architecture

YT++ is built as a lightweight, low-footprint extension using Manifest V3 APIs.

## Flow Diagrams
- **Content Injection:** `content.js` runs at `document_start` to apply hiding classes directly onto `<html>`.
- **Mutation Observer:** Watches dynamically loaded shelves on the home page and filters matching nodes.
- **Side Panel Interface:** Runs in the native browser side panel, reading/writing settings to `chrome.storage.local`.
