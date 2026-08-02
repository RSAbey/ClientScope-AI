# Playwright Browser Adapter (Sprint 05)

Working browser control layer. **No Google Maps, lead collection, or AI.**

## Adapter

`PlaywrightAdapter` implements `BrowserAdapterContract` and adds:

- Launch / close browser
- Create / destroy session
- Open URL, reload, back, forward
- Current URL, page title
- Screenshot (PNG data URL)
- Get HTML
- Browser status
- Browser events (via `BrowserEventBus`)

## Wiring

- Registered by `ResearchEngine.bootstrap()`
- Connected through `BrowserManager`
- Sessions stored in the shared browser research store

## UI

`/app/engine/control` — launch any URL, navigate, screenshot preview, HTML preview, events

## Setup

```bash
npm install
npm run playwright:install
npm run dev
```

Open `/app/engine/control` and launch a URL (e.g. `https://example.com`).
