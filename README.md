# Blocksy

AI-powered website generator with a Modern Neubrutalist studio interface. Describe your idea in a single prompt and Blocksy drafts a structured 12-section website you can preview across screen sizes, refine with AI instructions or visual controls, and export as clean React + Tailwind code.

## Features

- **Prompt-to-Site Generation** — Turn a plain-English brief into a structured 12-section website powered by the Google Gemini API.
- **Interactive Studio** — Three-panel editor with AI instructions, isolated live preview (desktop, tablet, and mobile), and visual controls side by side.
- **Adaptive Design Styles** — Each generated site gets its own palette, typography, and layout tailored to the prompt instead of forcing Neubrutalism onto the output.
- **React + Tailwind Export** — Download clean, production-ready code as a ZIP archive (`jszip`).
- **Auth & Persistence** — User authentication and project storage via Supabase.
- **Theme Support & Motion** — Light/dark mode toggle, smooth scrolling (`lenis`), and subtle animations (`motion/react`).
- **Custom Page Loader** — Branded Neubrutalist loading screen shown on initial page load.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS v4 + `clsx` + `tailwind-merge` + `class-variance-authority`
- **AI:** Google Gemini API (`@google/genai`)
- **Backend / Auth:** Supabase (`@supabase/supabase-js`)
- **State & Validation:** Zustand + Zod
- **Animation & UX:** Motion (`motion/react`), Lenis, Lucide icons

## Getting Started

### 1. Install dependencies

```bash
npm install
```

*(You can also use `bun install` if you have Bun installed.)*

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

| Variable | Description |
| :--- | :--- |
| `GEMINI_API_KEY` | Server-side Google Gemini API key |
| `APP_URL` | Hosted app URL (used for callbacks & self-referential links) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (client-safe) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key (client-safe) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (**server-only**) |
| `PORT` | Optional server port (defaults to `3000`) |

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Production build

```bash
npm run build
npm run start
```

## Scripts

- `npm run dev` — Start the dev server via `scripts/dev.mjs`
- `npm run build` — Create an optimized production build
- `npm run start` — Start the production server on port `3000`
- `npm run lint` — Type-check the project with `tsc --noEmit`
- `npm run clean` — Remove build artifacts (`.next`, `dist`, `server.js`)

## Project Structure

```text
├── public/
│   ├── images/          # Optimized landing example thumbnails
│   └── assets/          # Static brand & media assets
├── scripts/             # Dev server & helper scripts
├── src/
│   ├── app/             # Next.js App Router pages, layouts & API routes
│   ├── components/
│   │   ├── auth/        # Auth provider & forms
│   │   ├── landing/     # Hero, preview, examples, features, pricing & FAQ
│   │   ├── providers/   # Smooth scroll provider
│   │   └── ui/          # Shared UI primitives, logo & page loader
│   └── lib/             # Utilities, validations & Supabase helpers
├── supabase/            # Database schema & migrations
└── next.config.ts       # Next.js configuration & security headers
```

## Deployment

Deploy directly to Vercel or any Node.js host:

1. Push the repository to GitHub.
2. Add the environment variables from `.env.example` in your hosting dashboard.
3. Build with `npm run build` and start with `npm run start`.
