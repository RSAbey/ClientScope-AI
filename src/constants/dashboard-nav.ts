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
  | "sources";

export const dashboardNavGroups: DashboardNavGroup[] = [
  {
    label: "Overview",
    items: [{ href: "/app/dashboard", label: "Dashboard", icon: "dashboard" }],
  },
  {
    label: "Research Center",
    items: [
      { href: "/app/research", label: "Research Dashboard", icon: "research" },
      { href: "/app/research/jobs", label: "Research Jobs", icon: "jobs" },
      { href: "/app/research/jobs/new", label: "Create Job", icon: "plus" },
      { href: "/app/research/queue", label: "Research Queue", icon: "queue" },
      { href: "/app/research/monitor", label: "Job Monitor", icon: "monitor" },
      { href: "/app/research/leads", label: "Lead Database", icon: "leads" },
      { href: "/app/research/history", label: "Research History", icon: "history" },
      { href: "/app/research/saved", label: "Saved Searches", icon: "saved" },
      { href: "/app/research/sources", label: "Research Sources", icon: "sources" },
      { href: "/app/research/settings", label: "Research Settings", icon: "settings" },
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
  { href: "/app/research/jobs/new", label: "Create Research Job" },
  { href: "/app/crm/contacts", label: "New Contact" },
  { href: "/app/crm/meetings", label: "Schedule Meeting" },
  { href: "/app/proposals", label: "Create Proposal" },
  { href: "/app/email", label: "Compose Email" },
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
    title: "Research Center",
    description: "AI Sales Research System for discovering potential clients.",
    status: "Architecture",
  },
  "/app/research/jobs": {
    title: "Research Jobs",
    description: "Manage research jobs across the discovery pipeline.",
    status: "Architecture",
  },
  "/app/research/jobs/new": {
    title: "Create Job",
    description: "Define criteria and enqueue a new research job.",
    status: "Architecture",
  },
  "/app/research/queue": {
    title: "Research Queue",
    description: "Priority queue of waiting and running research jobs.",
    status: "Architecture",
  },
  "/app/research/monitor": {
    title: "Job Monitor",
    description: "Live status, logs, and worker activity for research jobs.",
    status: "Architecture",
  },
  "/app/research/leads": {
    title: "Lead Database",
    description: "Companies collected by research jobs before CRM sync.",
    status: "Architecture",
  },
  "/app/research/history": {
    title: "Research History",
    description: "Completed, cancelled, and failed research runs.",
    status: "Architecture",
  },
  "/app/research/saved": {
    title: "Saved Searches",
    description: "Reusable research criteria for repeat discovery runs.",
    status: "Architecture",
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
