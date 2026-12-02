# ResumeCraft

ResumeCraft helps college students and fresh graduates turn coursework, skills, and projects into a professional resume. Users can create several versions, see edits in a live preview, save private drafts, and download a selectable-text A4 PDF.

## Workshop scope

- **P0 workshop demo:** Public landing page with a sample resume, email registration and login, private dashboard, create/edit/delete, five core editor sections, Classic template, responsive preview, explicit Save draft, and PDF download.
- **P1 product MVP completion:** Work experience, certifications, and Modern template. Start these after the P0 hosted walkthrough passes.

## Local setup

You need Node.js 20 or newer (the project was built and verified with Node 24 / npm 10).

### Option A — Demo mode (no setup, works immediately)

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. With no environment variables set, the app runs in **demo mode**: registration, login, dashboards, and resumes all work, but accounts and resumes are stored only in your browser's `localStorage`. Demo data never leaves your machine and is separate for each browser. This is the fastest way to try the complete workflow.

### Option B — Supabase mode (real accounts and database)

1. Create a Supabase project and apply the migration in `supabase/migrations/` (see [DEPLOYMENT.md](DEPLOYMENT.md)). This creates the single `resumes` table with Row Level Security owner policies.
2. Copy `.env.example` to `.env.local` and fill in your project's URL and browser publishable key:

   ```
   VITE_SUPABASE_URL=<your project URL>
   VITE_SUPABASE_PUBLISHABLE_KEY=<your publishable key>
   ```

3. Run `npm ci`, then `npm run dev`. The app now uses Supabase Auth and PostgreSQL; if your Supabase project requires email confirmation, registration shows a **Check your email** state.

Switching modes needs no code changes — the data layer in `src/lib/store.ts` picks the implementation from the environment variables.

| Command | Purpose |
|---|---|
| `npm ci` | Install the dependencies pinned in the starter lockfile. |
| `npm run dev` | Run the Vite development server. |
| `npm run build` | Run the production build, including the TypeScript check. |
| `npm run preview` | Serve the built bundle locally for a production-build smoke test. |

## Project documents

| Document | Purpose |
|---|---|
| [PRD.md](PRD.md) | Scope and acceptance criteria |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Visual tokens, screen patterns, and accessibility |
| [TECH_STACK.md](TECH_STACK.md) | Approved tools and responsibilities |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Routes, data, authentication, and PDF flow |
| [AGENTS.md](AGENTS.md) | Development rules for contributors and coding agents |
| [TASKS.md](TASKS.md) | Implementation order and phase gates |
| [TESTING.md](TESTING.md) | Workshop test cases and release checks |
| [DEPLOYMENT.md](DEPLOYMENT.md) | GitHub, Supabase, Vercel, and environment setup |
