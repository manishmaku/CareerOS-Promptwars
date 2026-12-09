# CareerOS — Personal AI Career Companion

CareerOS guides a student step-by-step from career confusion to career clarity and first-role readiness—without login walls, job-portal clutter, resume templates, or passive chatbots.

## Built For Students Starting From Zero
- **Starter Journey:** Designed around a 1st-Year B.Tech CSE student who knows basic C/Python/HTML, follows Google/AI product updates, enjoys photography & videography, and does not yet know which path to choose (customizable anytime via **My Profile**).
- **Zero Login / Incognito Friendly:** Opens straight into the interactive workspace. Student memory persists locally in the browser (`localStorage`), while all Gemini API calls run exclusively server-side.

## How All 8 CareerOS Building Blocks Fit Into 6 Simple Tabs
1. **My Home** *(Personal AI Career Agent & End-to-End Journey)* — Tracks the student's current stage (`Stage 0` to `Stage 5`), highlights **Do This Next**, manages a weekly checklist, and surfaces deadline reminders.
2. **Discover** *(Interest, Stream & Path Discovery)* — 10 quick tap-or-type questions about subjects, strengths, and hobbies that recommend 3 fitting streams/paths with a **2-Hour Test Drive**.
3. **Roadmap** *(Step-by-Step Milestones)* — 4-phase milestone checklist, monthly skills/certifications, and alternative pathway guidance.
4. **Learn & Build** *(Skill Gap Plan, Search-Grounded Courses, Projects & GitHub)* — Analyzes skill gaps, generates a 5-day study routine, pulls verified guides via Gemini Google Search grounding, creates custom + open-source project blueprints with `README.md` drafts, and critiques live public GitHub repositories.
5. **Opportunities** *(Hackathons, Ideathons, Fellowships & Scholarships)* — Unified deadline tracker with category filters, reminders, and Google Search-grounded discovery.
6. **Career Agent & Career Guide** *(Identity, Readiness & Proactive Mentor)* — Honest readiness gates ("learn or build first"), LinkedIn/GitHub headline & project talking points, and interactive mock practice.

## Architecture & Security
- **Frontend:** React + TypeScript + Vite + Tailwind CSS (`src/`)
- **Backend Proxy:** Express (`server.ts` + `server/gemini.ts`) using `@google/genai` (`gemini-4-hydrogen` with automatic transient fallback to `gemini-3.1-flash-lite`)
- **Secret Protection:** `GEMINI_API_KEY` is read strictly on the server via `process.env.GEMINI_API_KEY` and is never exposed in client bundles or public GitHub commits (`.env*` is gitignored).

## Testing & Quality Assurance
CareerOS includes unit, React component, and Express API integration tests powered by **Vitest**, **React Testing Library**, and **Supertest**, plus strict TypeScript (`strict: true`), ESLint (`eslint.config.js`), and automated CI checks in `.github/workflows/ci.yml`:
- `src/hooks/useCareerOS.test.ts` — State initialization, Incognito/corrupted storage recovery, stage progression math, and reset behavior.
- `src/lib/api.test.ts` — Typed API client payload and error handling tests.
- `src/components/__tests__/CareerOS.test.tsx`, `InteractionsAndA11y.test.tsx`, `FullJourneyExhaustive.test.tsx` — End-to-end UI navigation, Discovery -> Roadmap flow, filters, modal/drawer keyboard focus traps, and accessibility assertions.
- `server/__tests__/server.test.ts` & `validation.test.ts` — Gemini retry/error helper unit tests, security header/sanitization guards, and Express endpoint integration tests (with mocked Gemini SDK).

```bash
npm run lint           # TypeScript strict check + ESLint
npm test               # Run all 7 test suites (36 tests)
npm run test:coverage  # Run suite with v8 coverage report
```

## Local Development
```bash
npm install
cp .env.example .env
# Add GEMINI_API_KEY to .env
npm run dev
```
The app runs at `http://localhost:3000`.
