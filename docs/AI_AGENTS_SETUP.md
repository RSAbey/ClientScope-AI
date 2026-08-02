# Enterprise AI Agent Framework (Sprint 04)

Architecture-only agent system. **No Gemini calls, Playwright, scraping, or browser automation.**

## Built-in agents

- Core Agent
- Sales Agent
- Research Agent
- Proposal Agent
- Email Agent
- CEO Agent

Register unlimited future agents via `AgentRegistry.register(definition)`.

## Every agent includes

Configuration · Memory · Planning · Execution · Observation · Events · Settings · Logs · Status · Metrics

## Infrastructure

| Component | Role |
|-----------|------|
| Agent Manager | Lifecycle + tick loop |
| Agent Registry | Definitions + instances |
| Agent State | Framework state machine |
| Agent Event Bus | Cross-agent events |
| Agent Queue | Task queue |
| Agent Memory | Scoped memory store |
| Agent Planner | Architecture plans (no LLM) |
| Agent Executor | Stub step runner |
| Agent Observer | Observation recorder |

## Browser Manager integration

Interface only via `BrowserCapabilityPort`:

- `NullBrowserCapabilityPort`
- `BrowserManagerCapabilityPort` (acknowledges requests, does not open browsers)

Research Agent has `browserAccessEnabled: true` and uses the port during plan steps.

## UI

- `/app/agents` — Agent Dashboard
- `/app/agents/running` — Running Agents
- `/app/agents/completed` — Completed Tasks
- `/app/agents/queued` — Queued Tasks
- `/app/agents/memory` — Memory
- `/app/agents/logs` — Logs
- `/app/agents/metrics` — Metrics

## Code

- Types: `src/types/ai-agents.ts`
- Zod: `src/schemas/ai-agents.ts`
- Module: `src/modules/ai-agents/`
- UI: `src/components/ai-agents/`
