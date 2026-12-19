# Browser Space

Browser Space is a Chrome Manifest V3 extension built with WXT, React, and TypeScript.

## Requirements
- Node.js 20.
- npm

## Setup
```bash
npm install
npm run dev
```

## Production
```bash
npm run build
npm run zip
```

Load `.output/chrome-mv3` from `chrome://extensions` with Developer Mode enabled.

## Structure
- `entrypoints/background.ts` — extension service worker and browser event handling.
- `entrypoints/content/` — content-script entrypoint.
- `entrypoints/newtab/` — React-powered New Tab dashboard.
- `entrypoints/popup/` — React extension popup.
- `src/content/` — Dynamic Island, left tab sidebar, and shared page integration.

The existing dashboard styles and interactions, Dynamic Island, sidebar, popup controls, music controls, bookmarks, downloads, and tab actions are retained.
