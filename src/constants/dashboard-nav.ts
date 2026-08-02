export type DashboardNavItem = {
  href: string;
  label: string;
  icon: DashboardIconName;
};

export type DashboardNavGroup = {
  label: string;
  items: DashboardNavItem[];
};

export type DashboardIconName =
  | "dashboard"
  | "agent"
  | "crm"
  | "companies"
  | "contacts"
  | "meetings"
  | "proposals"
  | "email"
  | "projects"
  | "analytics"
  | "ceo"
  | "settings"
  | "profile"
  | "search"
  | "bell"
  | "plus"
  | "sun"
  | "moon"
  | "menu"
  | "chevron"
  | "logout"
  | "research"
  | "jobs"
  | "queue"
  | "monitor"
  | "leads"
  | "history"
  | "saved"
  | "sources"
  | "spark"
  | "engine"
  | "pipeline"
  | "logs"
  | "errors"
  | "memory"
  | "metrics";

export const dashboardNavGroups: DashboardNavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/app/dashboard", label: "Dashboard", icon: "dashboard" }],
  },
  {
    label: "AI Agents",
    items: [
      { href: "/app/agents", label: "Agent Dashboard", icon: "agent" },
      { href: "/app/agents/research", label: "Research Agent", icon: "research" },
      { href: "/app/agents/running", label: "Running Agents", icon: "jobs" },
      { href: "/app/agents/completed", label: "Completed Tasks", icon: "history" },
      { href: "/app/agents/queued", label: "Queued Tasks", icon: "queue" },
      { href: "/app/agents/memory", label: "Memory", icon: "memory" },
      { href: "/app/agents/logs", label: "Logs", icon: "logs" },
      { href: "/app/agents/metrics", label: "Metrics", icon: "metrics" },
    ],
  },
  {
    label: "Lead Intelligence",
    items: [
      { href: "/app/research", label: "Lead Intelligence", icon: "research" },
      { href: "/app/research/jobs", label: "Research Jobs", icon: "jobs" },
      { href: "/app/research/leads", label: "Lead Database", icon: "leads" },
      { href: "/app/research/queue", label: "Research Queue", icon: "queue" },
      { href: "/app/research/history", label: "Research History", icon: "history" },
      { href: "/app/research/saved", label: "Saved Searches", icon: "saved" },
      {
        href: "/app/research/recommendations",
        label: "AI Recommendations",
        icon: "spark",
      },
    ],
  },
  {
    label: "Research Engine",
    items: [
      { href: "/app/engine", label: "Engine Dashboard", icon: "engine" },
      { href: "/app/engine/health", label: "Browser Health", icon: "monitor" },
      { href: "/app/engine/control", label: "Browser Control", icon: "monitor" },
      { href: "/app/engine/sessions", label: "Browser Sessions", icon: "monitor" },
      { href: "/app/engine/running", label: "Running Sessions", icon: "jobs" },
      { href: "/app/engine/pipeline", label: "Pipeline", icon: "pipeline" },
      { href: "/app/engine/extraction", label: "Lead Extraction", icon: "leads" },
      { href: "/app/engine/logs", label: "Logs", icon: "logs" },
      { href: "/app/engine/errors", label: "Errors", icon: "errors" },
    ],
  },
  {
    label: "Sales",
    items: [
      { href: "/app/sales-agent", label: "AI Sales Agent", icon: "agent" },
      { href: "/app/crm", label: "CRM", icon: "crm" },
      { href: "/app/crm/companies", label: "Companies", icon: "companies" },
      { href: "/app/crm/contacts", label: "Contacts", icon: "contacts" },
      { href: "/app/crm/meetings", label: "Meetings", icon: "meetings" },
      { href: "/app/proposals", label: "Proposal Center", icon: "proposals" },
      { href: "/app/email", label: "Email Center", icon: "email" },
    ],
  },
  {
    label: "Delivery",
    items: [
      { href: "/app/projects", label: "Projects", icon: "projects" },
      { href: "/app/analytics", label: "Analytics", icon: "analytics" },
      { href: "/app/ceo", label: "CEO Dashboard", icon: "ceo" },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/app/settings", label: "Settings", icon: "settings" },
      { href: "/app/profile", label: "Profile", icon: "profile" },
    ],
  },
];

export const dashboardQuickActions = [
  { href: "/app/agents", label: "AI Agents" },
  { href: "/app/engine", label: "Research Engine" },
  { href: "/app/research/jobs/new", label: "Create Research Job" },
  { href: "/app/proposals", label: "Create Proposal" },
] as const;

export const moduleMeta: Record<
  string,
  { title: string; description: string; status: string }
> = {
  "/app/dashboard": {
    title: "Dashboard",
    description: "Operational overview for the ClientScope AI Sales Operating System.",
    status: "Foundation",
  },
  "/app/research": {
    title: "Lead Intelligence Center",
    description: "Discover, score, and prioritize potential clients for 360 Technologies.",
    status: "Sprint 02",
  },
  "/app/research/jobs": {
    title: "Research Jobs",
    description: "Create, edit, pause, resume, cancel, and delete discovery jobs.",
    status: "Sprint 02",
  },
  "/app/research/jobs/new": {
    title: "Create Job",
    description: "Define criteria and enqueue a new research job.",
    status: "Sprint 02",
  },
  "/app/research/queue": {
    title: "Research Queue",
    description: "Priority queue of pending and running research jobs.",
    status: "Sprint 02",
  },
  "/app/research/monitor": {
    title: "Job Monitor",
    description: "Live status, logs, and worker activity for research jobs.",
    status: "Architecture",
  },
  "/app/research/leads": {
    title: "Lead Database",
    description: "Companies collected by research jobs before CRM sync.",
    status: "Sprint 02",
  },
  "/app/research/history": {
    title: "Research History",
    description: "Completed, running, and cancelled jobs with statistics.",
    status: "Sprint 02",
  },
  "/app/research/saved": {
    title: "Saved Searches",
    description: "Reusable research criteria for repeat discovery runs.",
    status: "Sprint 02",
  },
  "/app/research/recommendations": {
    title: "AI Recommendations",
    description: "Prioritized solution recommendations with confidence and budget estimates.",
    status: "Sprint 02",
  },
  "/app/research/sources": {
    title: "Research Sources",
    description: "Configured discovery channels and collector readiness.",
    status: "Architecture",
  },
  "/app/research/settings": {
    title: "Research Settings",
    description: "Defaults for concurrency, priority, and source selection.",
    status: "Architecture",
  },
  "/app/engine": {
    title: "Research Engine",
    description: "Browser research infrastructure dashboard — sessions, queue, and pipelines.",
    status: "Sprint 05",
  },
  "/app/engine/health": {
    title: "Browser Health",
    description: "Playwright diagnostics — install, Chromium, launch, screenshot, and HTML checks.",
    status: "Runtime",
  },
  "/app/engine/control": {
    title: "Browser Control",
    description: "Playwright browser controls — launch, navigate, screenshot, and inspect any URL.",
    status: "Sprint 05",
  },
  "/app/engine/sessions": {
    title: "Browser Sessions",
    description: "Manage Playwright browser sessions.",
    status: "Sprint 05",
  },
  "/app/engine/running": {
    title: "Running Sessions",
    description: "Active and navigating browser sessions.",
    status: "Sprint 03",
  },
  "/app/engine/pipeline": {
    title: "Research Pipeline",
    description: "Staged research and validation pipeline runs.",
    status: "Sprint 03",
  },
  "/app/engine/extraction": {
    title: "Lead Extraction",
    description: "Universal DOM lead extraction for any website — scoring, confidence, and JSON preview.",
    status: "Sprint 07",
  },
  "/app/engine/logs": {
    title: "Browser Logs",
    description: "Event bus stream for the Research Engine.",
    status: "Sprint 03",
  },
  "/app/engine/errors": {
    title: "Browser Errors",
    description: "Failed navigations, sessions, and pipeline stages.",
    status: "Sprint 03",
  },
  "/app/agents": {
    title: "AI Agents",
    description: "Enterprise AI Agent Framework — configuration, memory, planning, and execution stubs.",
    status: "Sprint 04",
  },
  "/app/agents/research": {
    title: "Research Agent",
    description: "Working AI Research Agent — BrowserManager-only page intelligence for any public URL.",
    status: "Sprint 06",
  },
  "/app/agents/running": {
    title: "Running Agents",
    description: "Agents currently planning, executing, or observing.",
    status: "Sprint 04",
  },
  "/app/agents/completed": {
    title: "Completed Tasks",
    description: "Finished agent tasks across all registered agents.",
    status: "Sprint 04",
  },
  "/app/agents/queued": {
    title: "Queued Tasks",
    description: "Pending work in the agent queue.",
    status: "Sprint 04",
  },
  "/app/agents/memory": {
    title: "Agent Memory",
    description: "Short, working, long, and episodic memory entries.",
    status: "Sprint 04",
  },
  "/app/agents/logs": {
    title: "Agent Logs",
    description: "Agent event bus stream.",
    status: "Sprint 04",
  },
  "/app/agents/metrics": {
    title: "Agent Metrics",
    description: "Framework and per-agent operational metrics.",
    status: "Sprint 04",
  },
  "/app/sales-agent": {
    title: "AI Sales Agent",
    description: "Conversational AI assistant for discovery, outreach, and deal coaching.",
    status: "Coming soon",
  },
  "/app/crm": {
    title: "CRM",
    description: "Pipeline, leads, and relationship management hub.",
    status: "Coming soon",
  },
  "/app/crm/companies": {
    title: "Companies",
    description: "Account and organization records for 360 Technologies clients.",
    status: "Coming soon",
  },
  "/app/crm/contacts": {
    title: "Contacts",
    description: "People and stakeholder directory linked to companies and deals.",
    status: "Coming soon",
  },
  "/app/crm/meetings": {
    title: "Meetings",
    description: "Sales calls, demos, and follow-up scheduling.",
    status: "Coming soon",
  },
  "/app/proposals": {
    title: "Proposal Center",
    description: "Generate, version, and export enterprise proposals.",
    status: "Coming soon",
  },
  "/app/email": {
    title: "Email Center",
    description: "Templates, sequences, and client communication logs.",
    status: "Coming soon",
  },
  "/app/projects": {
    title: "Projects",
    description: "Delivery tracking for won engagements.",
    status: "Coming soon",
  },
  "/app/analytics": {
    title: "Analytics",
    description: "Conversion, cycle time, and revenue performance views.",
    status: "Coming soon",
  },
  "/app/ceo": {
    title: "CEO Dashboard",
    description: "Executive rollups, forecasts, and strategic KPIs.",
    status: "Coming soon",
  },
  "/app/settings": {
    title: "Settings",
    description: "Organization preferences, branding, and workspace configuration.",
    status: "Coming soon",
  },
  "/app/profile": {
    title: "Profile",
    description: "Your account details, role, and personal preferences.",
    status: "Coming soon",
  },
};
