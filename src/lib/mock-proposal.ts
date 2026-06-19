import type { GeminiProposal } from "@/types/proposal";

type ProjectTemplate = {
  id: string;
  keywords: string[];
  summary: string;
  features: string[];
  timeline: string;
  cost: string;
  stack: string;
};

const PROJECT_TEMPLATES: ProjectTemplate[] = [
  {
    id: "ecommerce",
    keywords: [
      "ecommerce",
      "e-commerce",
      "shop",
      "store",
      "cart",
      "checkout",
      "payment",
      "product catalog",
    ],
    summary:
      "A full-featured e-commerce platform enabling customers to browse products, manage carts, and complete secure online purchases. The solution includes an admin dashboard for inventory, orders, and sales reporting tailored to the requirements provided.",
    features: [
      "Product catalog with categories, search, and filtering",
      "Shopping cart and secure checkout flow",
      "User registration, login, and profile management",
      "Payment gateway integration (Stripe / PayHere)",
      "Order tracking and email notifications",
      "Admin dashboard for products, orders, and customers",
      "Responsive design for mobile and desktop",
    ],
    timeline:
      "Phase 1 — Discovery & UI/UX (1 week): Requirements refinement, wireframes, and design approval.\nPhase 2 — Core Development (3 weeks): Catalog, auth, cart, and checkout.\nPhase 3 — Admin & Integrations (2 weeks): Dashboard, payments, and notifications.\nPhase 4 — Testing & Launch (1 week): QA, deployment, and handover.\nTotal estimated duration: 7 weeks.",
    cost: "Development: LKR 850,000\nUI/UX Design: LKR 120,000\nThird-party integrations: LKR 80,000\nTesting & deployment: LKR 50,000\nTotal estimate: LKR 1,100,000 (excluding ongoing hosting and payment fees)",
    stack:
      "Frontend: Next.js, React, Tailwind CSS\nBackend: Next.js API Routes / Node.js\nDatabase: PostgreSQL with Prisma ORM\nAuth: NextAuth.js\nPayments: Stripe or PayHere\nHosting: Vercel + managed PostgreSQL (Neon/Supabase)",
  },
  {
    id: "mobile",
    keywords: [
      "mobile",
      "ios",
      "android",
      "app",
      "react native",
      "flutter",
    ],
    summary:
      "A cross-platform mobile application delivering the core workflows described in the client brief on both iOS and Android. The build focuses on performance, offline-friendly flows where needed, and a polished native-feel user experience.",
    features: [
      "Cross-platform iOS and Android app (React Native / Expo)",
      "User authentication and secure session handling",
      "Core feature modules mapped to client requirements",
      "Push notifications for key user events",
      "REST/GraphQL API integration with backend services",
      "App store deployment support (TestFlight & Play Console)",
      "Analytics and crash reporting setup",
    ],
    timeline:
      "Phase 1 — Planning & Design (1.5 weeks): User flows, UI kit, and API contract.\nPhase 2 — MVP Build (4 weeks): Auth, core screens, and API wiring.\nPhase 3 — Polish & Testing (2 weeks): Performance, device testing, bug fixes.\nPhase 4 — Store Submission (1 week): Build, review, and launch.\nTotal estimated duration: 8–9 weeks.",
    cost: "Mobile development: LKR 950,000\nUI/UX design: LKR 150,000\nBackend API (if required): LKR 350,000\nApp store & QA: LKR 75,000\nTotal estimate: LKR 1,525,000",
    stack:
      "Mobile: React Native with Expo\nBackend: Node.js / Next.js API\nDatabase: PostgreSQL\nAuth: Firebase Auth or JWT-based service\nNotifications: Firebase Cloud Messaging\nCI/CD: EAS Build + GitHub Actions",
  },
  {
    id: "saas",
    keywords: [
      "saas",
      "dashboard",
      "crm",
      "subscription",
      "multi-tenant",
      "admin panel",
      "analytics",
    ],
    summary:
      "A scalable SaaS web application with role-based access, a client-facing dashboard, and administrative controls. The platform is structured to support growth, subscription billing, and the operational workflows outlined in the requirements.",
    features: [
      "Multi-role authentication (admin, manager, user)",
      "Interactive dashboard with charts and KPIs",
      "CRUD modules for core business entities",
      "Subscription billing and plan management",
      "Email notifications and activity audit log",
      "Settings, profile, and team management",
      "API layer for future integrations",
    ],
    timeline:
      "Phase 1 — Architecture & Design (2 weeks): Data model, RBAC, and UI system.\nPhase 2 — Core Platform (4 weeks): Auth, dashboard, and primary modules.\nPhase 3 — Billing & Admin (2 weeks): Subscriptions, settings, and reports.\nPhase 4 — QA & Deployment (1 week): Testing, staging, and production launch.\nTotal estimated duration: 9 weeks.",
    cost: "Platform development: LKR 1,200,000\nUI/UX & design system: LKR 180,000\nBilling integration: LKR 100,000\nDevOps & deployment: LKR 80,000\nTotal estimate: LKR 1,560,000",
    stack:
      "Frontend: Next.js 15, React, Tailwind CSS, shadcn/ui\nBackend: Next.js Server Actions & API Routes\nDatabase: PostgreSQL (Supabase / Neon)\nAuth: Clerk or NextAuth.js\nBilling: Stripe Billing\nMonitoring: Sentry + Vercel Analytics",
  },
  {
    id: "website",
    keywords: [
      "website",
      "landing",
      "portfolio",
      "brochure",
      "corporate",
      "cms",
      "blog",
    ],
    summary:
      "A modern, responsive marketing website designed to communicate the brand clearly and convert visitors into leads. Content sections, contact flows, and basic CMS capabilities will be shaped around the client's stated requirements.",
    features: [
      "Responsive multi-page website with modern UI",
      "Hero, services, about, and contact sections",
      "Contact form with email notifications",
      "Basic CMS for content updates (blog/news optional)",
      "SEO metadata, sitemap, and performance optimization",
      "Google Analytics integration",
      "Deployment with SSL and domain setup",
    ],
    timeline:
      "Phase 1 — Content & Design (1 week): Sitemap, copy structure, and visual design.\nPhase 2 — Development (2 weeks): Page build, forms, and CMS wiring.\nPhase 3 — QA & Launch (3–5 days): Cross-browser testing and go-live.\nTotal estimated duration: 3–4 weeks.",
    cost: "Design & development: LKR 350,000\nCMS setup: LKR 50,000\nSEO & analytics: LKR 40,000\nDeployment & training: LKR 30,000\nTotal estimate: LKR 470,000",
    stack:
      "Frontend: Next.js, React, Tailwind CSS\nCMS: Sanity / Contentful (optional)\nForms: Resend or Nodemailer\nHosting: Vercel\nAnalytics: Google Analytics 4",
  },
];

const DEFAULT_TEMPLATE: ProjectTemplate = {
  id: "general",
  keywords: [],
  summary:
    "A custom software solution built to address the client's stated requirements with a focus on reliability, maintainability, and a clear delivery roadmap. The scope covers user-facing features, backend logic, and deployment readiness.",
  features: [
    "Requirements-driven feature implementation",
    "User authentication and role management",
    "Core business logic and data management",
    "Responsive web interface",
    "RESTful API for integrations",
    "Automated testing for critical paths",
    "Production deployment and documentation",
  ],
  timeline:
    "Phase 1 — Discovery (1 week): Scope confirmation, wireframes, and technical plan.\nPhase 2 — Development (4 weeks): Core features and API implementation.\nPhase 3 — Integration & QA (1.5 weeks): Testing, fixes, and client review.\nPhase 4 — Launch (3–5 days): Deployment, training, and handover.\nTotal estimated duration: 6–7 weeks.",
  cost: "Core development: LKR 650,000\nUI/UX design: LKR 100,000\nTesting & deployment: LKR 60,000\nProject management: LKR 40,000\nTotal estimate: LKR 850,000",
  stack:
    "Frontend: Next.js, React, TypeScript, Tailwind CSS\nBackend: Node.js / Next.js API Routes\nDatabase: PostgreSQL\nAuth: NextAuth.js or Clerk\nHosting: Vercel\nCI/CD: GitHub Actions",
};

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function scoreTemplate(template: ProjectTemplate, normalizedRequirements: string): number {
  return template.keywords.reduce((score, keyword) => {
    return normalizedRequirements.includes(keyword) ? score + 1 : score;
  }, 0);
}

function selectTemplate(requirements: string): ProjectTemplate {
  const normalized = normalizeText(requirements);

  let bestTemplate = DEFAULT_TEMPLATE;
  let bestScore = 0;

  for (const template of PROJECT_TEMPLATES) {
    const score = scoreTemplate(template, normalized);
    if (score > bestScore) {
      bestScore = score;
      bestTemplate = template;
    }
  }

  return bestScore > 0 ? bestTemplate : DEFAULT_TEMPLATE;
}

function extractProjectHint(requirements: string): string {
  const firstSentence = requirements.split(/[.!?\n]/)[0]?.trim();
  if (!firstSentence) {
    return "the described project";
  }

  const trimmed = firstSentence.slice(0, 120);
  return trimmed.length < firstSentence.length ? `${trimmed}…` : trimmed;
}

function personalizeSummary(template: ProjectTemplate, requirements: string): string {
  const hint = extractProjectHint(requirements);
  return `${template.summary} Scope reference: "${hint}".`;
}

function appendRequirementFeatures(
  template: ProjectTemplate,
  requirements: string
): string[] {
  const features = [...template.features];
  const normalized = normalizeText(requirements);

  const optionalFeatures: { keyword: string; feature: string }[] = [
    { keyword: "auth", feature: "OAuth / social login support" },
    { keyword: "login", feature: "Secure login and password recovery" },
    { keyword: "report", feature: "Exportable reports (PDF / CSV)" },
    { keyword: "search", feature: "Advanced search and filtering" },
    { keyword: "notification", feature: "In-app and email notifications" },
    { keyword: "api", feature: "Public API for third-party integrations" },
    { keyword: "admin", feature: "Administrative control panel" },
    { keyword: "real-time", feature: "Real-time updates via WebSockets" },
    { keyword: "chat", feature: "In-app messaging or live chat module" },
  ];

  for (const { keyword, feature } of optionalFeatures) {
    if (normalized.includes(keyword) && !features.includes(feature)) {
      features.push(feature);
    }
  }

  return features.slice(0, 10);
}

/**
 * Generates a realistic proposal from predefined templates when Gemini is unavailable.
 */
export function generateMockProposal(requirements: string): GeminiProposal {
  const template = selectTemplate(requirements);

  return {
    summary: personalizeSummary(template, requirements),
    features: appendRequirementFeatures(template, requirements),
    timeline: template.timeline,
    cost: template.cost,
    stack: template.stack,
  };
}
