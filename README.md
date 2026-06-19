# ClientScope AI

Turn client requirements into professional software project proposals in seconds — powered by Gemini AI.

Built for **Build With Cursor Live Sri Lanka**.

## Overview

ClientScope AI is a SaaS MVP that helps freelancers, agencies, and software companies generate professional project proposals from client requirements using AI.

### Generated Proposal Sections

- Project Summary
- Features List
- Timeline Estimate
- Cost Estimate (LKR)
- Recommended Tech Stack

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **AI:** Google Gemini (Phase 3)
- **Deployment:** Vercel-ready

## Getting Started

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── layout.tsx          # Root layout with metadata
│   ├── page.tsx            # Landing page
│   ├── globals.css         # Design system & theme
│   └── api/                # API routes (Phase 3)
├── components/
│   ├── layout/             # Header, Footer
│   ├── landing/            # Landing page sections
│   └── ui/                 # Reusable UI components
├── constants/              # Site config & content
├── lib/                    # Utilities
└── types/                  # TypeScript interfaces
```

## Development Phases

| Phase | Status | Description |
|-------|--------|-------------|
| **Phase 1** | ✅ Complete | Project setup, design system, landing page |
| **Phase 2** | 🔜 Next | Requirement input, generate button, loading & proposal UI |
| **Phase 3** | Planned | Gemini AI integration & API route |
| **Phase 4** | Planned | Polish, error handling, Vercel deployment |

## Deploy on Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

Set `GEMINI_API_KEY` in your Vercel environment variables before deploying Phase 3.

## License

MIT
