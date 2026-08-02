# Browser Research Infrastructure (Sprint 03)

Architecture-only browser research layer. **No Playwright, scraping, or Google Maps.**

## Modules

| Module | Responsibility |
|--------|----------------|
| Research Engine | Facade + metrics (`ResearchEngine`) |
| Browser Manager | Session lifecycle + adapter registration |
| Browser Sessions | Session records / status |
| Browser Events | Event bus (`BrowserEventBus`) |
| Browser Queue | Work queue for future workers |
| Browser State | Engine state machine |
| Navigation Service | Navigate contract (stub) |
| Research Pipeline | Staged discovery pipeline |
| Lead Validation Pipeline | Rule-based validation stubs |
| Research Dispatcher | Job → queue → pipeline routing |

## Plug-in contract

```ts
BrowserManager.registerAdapter(adapter); // BrowserAdapterContract
```

Real automation implements `launch`, `navigate`, and `close`. The null adapter stays registered until then.

## UI

- `/app/engine` — Engine Dashboard
- `/app/engine/sessions` — Browser Sessions
- `/app/engine/running` — Running Sessions
- `/app/engine/pipeline` — Pipeline + validation
- `/app/engine/logs` — Event logs
- `/app/engine/errors` — Error stream

## Code

- Types: `src/types/browser-research.ts`
- Zod: `src/schemas/browser-research.ts`
- Module: `src/modules/browser-research/`
- UI: `src/components/browser-research/`
