# Blocksy

AI-powered website generator built with Next.js 16, React 19, Tailwind CSS v4, Supabase, and the Google Gemini API.

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```
   *(Or use `bun install` if you have Bun installed.)*

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`

3. **Run the development server:**
   ```bash
   npx next dev --port 3000
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

- `npm run dev` — Start the dev server via `scripts/dev.mjs`
- `npm run build` — Build for production
- `npm run start` — Start the production server
- `npm run lint` — Type-check with TypeScript (`tsc --noEmit`)
