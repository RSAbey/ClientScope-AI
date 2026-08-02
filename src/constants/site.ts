export const siteConfig = {
  name: "ClientScope AI",
  tagline: "Turn client requirements into professional proposals in seconds",
  description:
    "AI-powered proposal generator for freelancers, agencies, and software companies. Paste requirements, get a complete project proposal with timeline, cost estimates in LKR, and tech stack recommendations.",
  url: "https://clientscope-ai.vercel.app",
  links: {
    github: "https://github.com",
    twitter: "https://twitter.com",
  },
} as const;

export const navLinks = [
  { label: "Generator", href: "#generator" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
] as const;

export const mobileNavLinks = [
  { label: "Home", href: "/" },
  { label: "Generator", href: "#generator" },
  { label: "Features", href: "#features" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
  { label: "Sign In", href: "/login" },
  { label: "Dashboard", href: "/app/dashboard" },
] as const;

export const targetUsers = [
  {
    title: "Freelancers",
    description: "Win more clients with polished proposals in minutes, not hours.",
    icon: "User",
  },
  {
    title: "Agencies",
    description: "Standardize proposal quality across your team with AI assistance.",
    icon: "Building2",
  },
  {
    title: "Software Companies",
    description: "Accelerate pre-sales with accurate scoping and cost estimates.",
    icon: "Code2",
  },
] as const;

export const proposalSections = [
  "Project Summary",
  "Features List",
  "Timeline Estimate",
  "Cost Estimate (LKR)",
  "Recommended Tech Stack",
] as const;
