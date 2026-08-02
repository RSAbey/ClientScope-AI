-- ClientScope AI — Sprint 02 Lead Intelligence Center
-- Run in Supabase SQL Editor after 001_profiles_rbac.sql

-- Enums
do $$ begin
  create type public.research_job_status as enum (
    'pending', 'waiting', 'running', 'paused', 'completed', 'cancelled', 'failed'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.research_priority as enum ('low', 'medium', 'high', 'urgent');
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.business_size as enum (
    'startup', 'smb', 'mid_market', 'enterprise', 'any'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.research_source_key as enum (
    'google_maps', 'company_website', 'facebook', 'linkedin', 'instagram', 'business_directories'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.lead_status as enum (
    'new', 'qualified', 'contacted', 'nurturing', 'converted', 'disqualified', 'archived'
  );
exception when duplicate_object then null;
end $$;

do $$ begin
  create type public.recommendation_priority as enum ('high', 'medium', 'low');
exception when duplicate_object then null;
end $$;

-- Research jobs
create table if not exists public.research_jobs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status public.research_job_status not null default 'pending',
  priority public.research_priority not null default 'medium',
  industry text not null default '',
  country text not null default 'Sri Lanka',
  province text not null default '',
  district text not null default '',
  location text not null default '',
  keywords text[] not null default '{}',
  minimum_rating numeric(2,1) not null default 0,
  maximum_companies integer not null default 50,
  business_size public.business_size not null default 'any',
  sources public.research_source_key[] not null default '{}',
  created_by uuid references auth.users (id) on delete set null,
  queue_position integer,
  companies_collected integer not null default 0,
  success_count integer not null default 0,
  failure_count integer not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  duration_ms integer,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists research_jobs_status_idx on public.research_jobs (status);
create index if not exists research_jobs_created_by_idx on public.research_jobs (created_by);

-- Research queue
create table if not exists public.research_queue (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.research_jobs (id) on delete cascade,
  priority public.research_priority not null default 'medium',
  status public.research_job_status not null default 'pending',
  position integer not null default 1,
  attempts integer not null default 0,
  max_attempts integer not null default 3,
  locked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id)
);

create index if not exists research_queue_position_idx on public.research_queue (position);

-- Lead database (research results)
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.research_jobs (id) on delete set null,
  company_name text not null,
  industry text,
  phone text,
  email text,
  website text,
  address text,
  location text,
  country text,
  province text,
  district text,
  rating numeric(2,1),
  lead_score integer not null default 0 check (lead_score >= 0 and lead_score <= 100),
  status public.lead_status not null default 'new',
  recommended_service text,
  source public.research_source_key not null default 'business_directories',
  crm_company_id uuid,
  raw_payload jsonb,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists leads_status_idx on public.leads (status);
create index if not exists leads_score_idx on public.leads (lead_score desc);

-- Saved searches
create table if not exists public.saved_searches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text not null default '',
  country text not null default 'Sri Lanka',
  province text not null default '',
  district text not null default '',
  location text not null default '',
  keywords text[] not null default '{}',
  minimum_rating numeric(2,1) not null default 0,
  maximum_companies integer not null default 50,
  business_size public.business_size not null default 'any',
  sources public.research_source_key[] not null default '{}',
  priority public.research_priority not null default 'medium',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- AI recommendations (architecture placeholders)
create table if not exists public.ai_recommendations (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references public.leads (id) on delete cascade,
  company_name text not null,
  priority public.recommendation_priority not null default 'medium',
  recommended_solution text not null,
  estimated_budget_lkr numeric(14,2),
  confidence_score integer not null default 0 check (confidence_score >= 0 and confidence_score <= 100),
  rationale text,
  industry text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ai_recommendations_priority_idx on public.ai_recommendations (priority);

-- Research logs
create table if not exists public.research_logs (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references public.research_jobs (id) on delete cascade,
  level text not null default 'info',
  message text not null,
  context jsonb,
  created_at timestamptz not null default now()
);

-- RLS
alter table public.research_jobs enable row level security;
alter table public.research_queue enable row level security;
alter table public.leads enable row level security;
alter table public.saved_searches enable row level security;
alter table public.ai_recommendations enable row level security;
alter table public.research_logs enable row level security;

-- Authenticated users can manage Lead Intelligence data (tighten later by org)
create policy "Authenticated read research_jobs"
  on public.research_jobs for select to authenticated using (true);
create policy "Authenticated insert research_jobs"
  on public.research_jobs for insert to authenticated with check (auth.uid() = created_by or created_by is null);
create policy "Authenticated update research_jobs"
  on public.research_jobs for update to authenticated using (true) with check (true);
create policy "Authenticated delete research_jobs"
  on public.research_jobs for delete to authenticated using (true);

create policy "Authenticated all research_queue"
  on public.research_queue for all to authenticated using (true) with check (true);

create policy "Authenticated all leads"
  on public.leads for all to authenticated using (true) with check (true);

create policy "Authenticated all saved_searches"
  on public.saved_searches for all to authenticated using (true) with check (true);

create policy "Authenticated all ai_recommendations"
  on public.ai_recommendations for all to authenticated using (true) with check (true);

create policy "Authenticated all research_logs"
  on public.research_logs for all to authenticated using (true) with check (true);

-- updated_at helpers
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists research_jobs_set_updated_at on public.research_jobs;
create trigger research_jobs_set_updated_at
  before update on public.research_jobs
  for each row execute function public.set_updated_at();

drop trigger if exists research_queue_set_updated_at on public.research_queue;
create trigger research_queue_set_updated_at
  before update on public.research_queue
  for each row execute function public.set_updated_at();

drop trigger if exists leads_set_updated_at on public.leads;
create trigger leads_set_updated_at
  before update on public.leads
  for each row execute function public.set_updated_at();

drop trigger if exists saved_searches_set_updated_at on public.saved_searches;
create trigger saved_searches_set_updated_at
  before update on public.saved_searches
  for each row execute function public.set_updated_at();

drop trigger if exists ai_recommendations_set_updated_at on public.ai_recommendations;
create trigger ai_recommendations_set_updated_at
  before update on public.ai_recommendations
  for each row execute function public.set_updated_at();
