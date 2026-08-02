# Lead Intelligence Center (Sprint 02)

Architecture-only management system for discovering potential clients.
**No browser automation, scraping, or Google Maps collectors in this sprint.**

## Apply database migration

In Supabase → **SQL Editor**, run in order:

1. `supabase/migrations/001_profiles_rbac.sql` (if not already applied)
2. `supabase/migrations/002_lead_intelligence.sql`

This creates:

- `research_jobs`, `research_queue`, `leads`, `saved_searches`, `ai_recommendations`, `research_logs`
- Enums for status, priority, sources, lead status, recommendation priority
- RLS policies for authenticated users

## App modules

| Path | Purpose |
|------|---------|
| `/app/research` | Lead Intelligence dashboard |
| `/app/research/jobs` | Research jobs CRUD |
| `/app/research/jobs/new` | Create job |
| `/app/research/jobs/[id]/edit` | Edit job |
| `/app/research/queue` | Queue cards |
| `/app/research/leads` | Lead database table |
| `/app/research/history` | History + statistics |
| `/app/research/saved` | Saved searches |
| `/app/research/recommendations` | AI recommendation cards |

## Architecture

- Types: `src/types/lead-intelligence.ts`
- Zod schemas: `src/schemas/lead-intelligence.ts`
- Services: `src/modules/lead-intelligence/` (Supabase repository placeholders + in-memory fallback)
- UI: `src/components/lead-intelligence/`

Until migration `002` is applied, the UI uses the in-memory store so the management system remains usable.
