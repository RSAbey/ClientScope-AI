import type { GeminiProposal } from "@/types/proposal";
import type { DeveloperGuidelines } from "@/types/developer-guidelines";

type StackProfile = {
  isNextJs: boolean;
  isReactNative: boolean;
  isNode: boolean;
  isPostgres: boolean;
  isMongo: boolean;
  isPrisma: boolean;
  isSupabase: boolean;
  hasAuth: boolean;
  hasPayments: boolean;
};

function analyzeStack(stack: string, features: string[]): StackProfile {
  const normalized = `${stack} ${features.join(" ")}`.toLowerCase();

  return {
    isNextJs: /next\.?js|next js/.test(normalized),
    isReactNative: /react native|expo|flutter|mobile app/.test(normalized),
    isNode: /node\.?js|express|nestjs/.test(normalized),
    isPostgres: /postgres|postgresql|supabase|neon/.test(normalized),
    isMongo: /mongo/.test(normalized),
    isPrisma: /prisma/.test(normalized),
    isSupabase: /supabase/.test(normalized),
    hasAuth: /auth|login|oauth|jwt|clerk|nextauth/.test(normalized),
    hasPayments: /stripe|payhere|payment|billing/.test(normalized),
  };
}

function buildArchitecture(profile: StackProfile, stack: string): string {
  if (profile.isReactNative) {
    return `Adopt a modular mobile-first architecture with a clear separation between presentation (screens/components), domain services, and API integration layers. Use ${stack.split("\n")[0] || "React Native"} for the client, backed by a REST or GraphQL API. State management should be centralized for auth and shared session data, with feature-scoped local state elsewhere. Enable offline-ready patterns where business rules require continuity.`;
  }

  if (profile.isNextJs) {
    return `Implement a layered Next.js App Router architecture: UI components, server actions/API routes, service layer, and data access. Use React Server Components for read-heavy views and client components only where interactivity is required. Keep business logic out of UI files — isolate it in /lib and /services. Recommended stack baseline: ${stack.replace(/\n/g, "; ")}.`;
  }

  return `Use a three-tier architecture: presentation layer, application/business logic layer, and data persistence layer. API boundaries should be explicit with typed contracts between frontend and backend. Favor modular feature folders over monolithic files. Baseline technologies: ${stack.replace(/\n/g, "; ")}.`;
}

function buildFolderStructure(profile: StackProfile): string[] {
  if (profile.isReactNative) {
    return [
      "src/",
      "├── app/                 # Navigation & root providers",
      "├── screens/             # Feature screens",
      "├── components/          # Reusable UI components",
      "├── hooks/               # Custom React hooks",
      "├── services/            # API & business logic",
      "├── store/               # Global state (auth, settings)",
      "├── types/               # Shared TypeScript types",
      "├── utils/               # Helpers & formatters",
      "└── assets/              # Images, fonts, icons",
    ];
  }

  if (profile.isNextJs) {
    return [
      "src/",
      "├── app/                 # App Router pages & API routes",
      "│   ├── (auth)/          # Auth route group",
      "│   ├── api/             # REST / route handlers",
      "│   └── layout.tsx",
      "├── components/",
      "│   ├── ui/              # Reusable UI primitives",
      "│   └── [feature]/       # Feature-specific components",
      "├── lib/                 # Utilities, clients, helpers",
      "├── services/            # Business logic & integrations",
      "├── types/               # Shared TypeScript interfaces",
      "├── constants/           # Config & static content",
      "└── hooks/               # Custom React hooks",
    ];
  }

  return [
    "project/",
    "├── src/",
    "│   ├── controllers/     # Request handlers",
    "│   ├── services/        # Business logic",
    "│   ├── models/          # Data models / ORM",
    "│   ├── routes/          # API route definitions",
    "│   ├── middleware/      # Auth, validation, logging",
    "│   ├── utils/           # Shared helpers",
    "│   └── types/           # TypeScript / interface defs",
    "├── tests/               # Unit & integration tests",
    "└── docs/                # API & architecture docs",
  ];
}

function buildCodingStandards(profile: StackProfile): string[] {
  const standards = [
    "Use TypeScript with strict mode enabled for all application code.",
    "Follow consistent naming: PascalCase for components/classes, camelCase for functions/variables.",
    "Keep functions small and single-purpose; extract shared logic into utilities or services.",
    "Write descriptive commit messages using Conventional Commits (feat, fix, chore, docs).",
    "Enforce ESLint and Prettier on every pull request via CI checks.",
    "Require code review approval before merging to the main branch.",
    "Document public APIs, environment variables, and non-obvious business rules.",
  ];

  if (profile.isNextJs) {
    standards.push(
      "Prefer Server Components by default; mark client components explicitly with \"use client\".",
      "Co-locate feature components but avoid circular imports across feature boundaries."
    );
  }

  if (profile.isPrisma) {
    standards.push(
      "Manage schema changes exclusively through Prisma migrations — no manual DB edits in production."
    );
  }

  return standards;
}

function buildDatabaseDesign(profile: StackProfile, features: string[]): string[] {
  const recommendations = [
    "Apply normalization (3NF) for transactional data; denormalize only for proven read-performance needs.",
    "Use UUID or ULID primary keys for distributed-friendly entity identifiers.",
    "Add created_at and updated_at timestamps on all core tables.",
    "Define foreign key constraints and cascading rules explicitly in the schema.",
    "Index columns used in WHERE, JOIN, and ORDER BY clauses — avoid over-indexing write-heavy tables.",
  ];

  if (profile.isPostgres) {
    recommendations.push(
      "Use PostgreSQL with row-level security (RLS) when multi-tenant isolation is required.",
      "Store enums as PostgreSQL ENUM types or lookup tables for referential integrity."
    );
  }

  if (profile.isMongo) {
    recommendations.push(
      "Design document schemas around access patterns; embed related data that is always read together.",
      "Create compound indexes matching the most frequent query filters."
    );
  }

  if (profile.isPrisma) {
    recommendations.push(
      "Define relations in schema.prisma with explicit onDelete behaviour.",
      "Use Prisma Client extensions for cross-cutting concerns (soft deletes, audit logging)."
    );
  }

  if (profile.hasAuth) {
    recommendations.push(
      "Store user credentials using bcrypt/argon2 hashing — never store plain-text passwords.",
      "Maintain a separate sessions or refresh_tokens table with expiry and revocation support."
    );
  }

  if (features.some((feature) => /order|cart|payment|invoice/i.test(feature))) {
    recommendations.push(
      "Use transactional boundaries for payment and order workflows to guarantee atomicity.",
      "Maintain an audit log table for financial state changes."
    );
  }

  return recommendations;
}

function buildSecurityGuidelines(profile: StackProfile): string[] {
  const guidelines = [
    "Validate and sanitize all user inputs on the server — never trust client-side validation alone.",
    "Store secrets and API keys in environment variables; never commit them to version control.",
    "Enforce HTTPS everywhere; enable HSTS in production.",
    "Apply rate limiting on authentication and public API endpoints.",
    "Keep dependencies updated; run automated vulnerability scans (npm audit, Dependabot).",
    "Implement structured logging without exposing PII or secrets in log output.",
    "Follow the principle of least privilege for service accounts and database roles.",
  ];

  if (profile.hasAuth) {
    guidelines.push(
      "Use secure, HttpOnly, SameSite cookies for session tokens where applicable.",
      "Implement account lockout or exponential backoff on repeated failed login attempts."
    );
  }

  if (profile.hasPayments) {
    guidelines.push(
      "Never handle raw card data on application servers — delegate to PCI-compliant payment providers.",
      "Verify webhook signatures from payment gateways before processing events."
    );
  }

  if (profile.isNextJs) {
    guidelines.push(
      "Configure Content Security Policy (CSP) headers via next.config or middleware.",
      "Use Next.js middleware for route-level authentication guards."
    );
  }

  return guidelines;
}

function buildDeploymentStrategy(profile: StackProfile, stack: string): string[] {
  const strategies = [
    "Use Git-based CI/CD: every merge to main triggers automated lint, test, and build steps.",
    "Maintain separate staging and production environments with identical configuration parity.",
    "Run database migrations as a pre-deploy step with rollback scripts prepared.",
    "Configure health-check endpoints and uptime monitoring post-deployment.",
    "Enable error tracking (e.g. Sentry) and performance monitoring in production.",
  ];

  if (profile.isNextJs) {
    strategies.push(
      "Deploy frontend and API routes to Vercel with preview deployments for every pull request.",
      "Use Vercel environment variables for staging/production secret management."
    );
  }

  if (profile.isReactNative) {
    strategies.push(
      "Use EAS Build for iOS/Android binaries with separate staging and production profiles.",
      "Distribute internal builds via TestFlight (iOS) and Play Console internal track (Android)."
    );
  }

  if (profile.isPostgres && profile.isSupabase) {
    strategies.push(
      "Use Supabase branching for staging databases; promote schema changes via migration pipeline."
    );
  } else if (profile.isPostgres) {
    strategies.push(
      "Host PostgreSQL on a managed provider (Neon, Supabase, or RDS) with automated backups enabled."
    );
  }

  if (/docker/i.test(stack)) {
    strategies.push(
      "Containerize services with Docker; use multi-stage builds to minimize image size."
    );
  }

  strategies.push(
    "Document rollback procedures and maintain a runbook for incident response."
  );

  return strategies;
}

export function generateDeveloperGuidelines(
  proposal: GeminiProposal
): DeveloperGuidelines {
  const profile = analyzeStack(proposal.stack, proposal.features);

  return {
    recommendedArchitecture: buildArchitecture(profile, proposal.stack),
    folderStructure: buildFolderStructure(profile),
    codingStandards: buildCodingStandards(profile),
    databaseDesign: buildDatabaseDesign(profile, proposal.features),
    securityGuidelines: buildSecurityGuidelines(profile),
    deploymentStrategy: buildDeploymentStrategy(profile, proposal.stack),
  };
}
