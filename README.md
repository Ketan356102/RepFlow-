# RepFlow: Your AI Fitness Coach

RepFlow is a web app that creates personalized workout and diet plans with AI, then helps you follow them set by set.

**Live demo:** https://rep-flow-io7l.vercel.app

## Features

- **Personalized plans** based on your goal, fitness level, equipment, diet preference and injuries
- **Diet plan** with meals, macros and meal swapping
- **Guided workouts** with set tracking, rest timer and exercise instructions
- **Video demonstrations** for exercises
- **Target muscle mode** with an interactive front and back body map
- **History and progress** pages for completed workouts
- **PDF export** and voice narration of your plan
- **Sign in** with Google or email and password

## Tech stack

| Area | Tools |
|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| UI | Tailwind CSS, shadcn/ui, Radix UI, Recharts |
| State and forms | Zustand, React Hook Form, Zod |
| Database | PostgreSQL with Prisma 7 |
| Authentication | Auth.js (NextAuth v5) |
| AI | Google Gemini through LangChain, with Pollinations as backup |
| Hosting | Vercel |

## Getting started

### Requirements

- Node.js 20.19+ or 22.12+
- A PostgreSQL database
- A [Gemini API key](https://aistudio.google.com/apikey)
- A Google OAuth client (for Google sign-in)

### Installation

```bash
git clone <your-repository-url>
cd repflow
npm install
```

### Environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=verify-full"
AUTH_SECRET="generate-with-npx-auth-secret"
AUTH_GOOGLE_ID="your-google-client-id"
AUTH_GOOGLE_SECRET="your-google-client-secret"
GOOGLE_API_KEY="your-gemini-api-key"

# Only for running a production build locally
AUTH_TRUST_HOST=true
```

Never commit this file.

### Set up the database

```bash
npx prisma generate
npx prisma db push
```

If the project has a `prisma/migrations` folder, use `npx prisma migrate deploy` instead of `db push`.

### Run

```bash
npm run dev
```

Open http://localhost:3000.

For Google sign-in, add this redirect URI to your OAuth client:

```
http://localhost:3000/api/auth/callback/google
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Check code with ESLint |

## Project structure

```
app/
  api/          API routes
  dashboard/    Plan, target muscle, history, progress, settings
  onboarding/   Fitness profile form
  workout/      Active workout session
components/     UI and feature components
hooks/          Zustand stores
lib/            Database, AI, types and validation
prisma/         Database schema
```

## Main API routes

| Route | Purpose |
|---|---|
| `/api/register` | Create an account |
| `/api/generate-plan` | Generate a fitness plan |
| `/api/fitness-plan`, `/api/fitness-plans` | Manage saved plans |
| `/api/swap-meal` | Replace a meal |
| `/api/video-search` | Find exercise videos |
| `/api/workout-session/start`, `/finish` | Start and finish workouts |
| `/api/workout-history`, `/api/stats` | History and statistics |

## Deployment

1. Push the project to GitHub and import it into [Vercel](https://vercel.com/new).
2. Add the environment variables above (`AUTH_TRUST_HOST` is not needed).
3. Set the build script to `prisma generate && next build`.
4. Add `https://YOUR-DOMAIN.vercel.app/api/auth/callback/google` to your Google OAuth redirect URIs.
5. Deploy.

## Disclaimer

RepFlow's plans are AI-generated and are not medical or nutritional advice. If you have an injury or health condition, talk to a qualified professional before starting. Stop exercising if you feel pain, dizziness or shortness of breath that is unusual for you.

## Privacy

RepFlow uses profile details, such as name, age, goals and injuries, to generate plans. These are sent to the AI provider (Google Gemini, or Pollinations as backup).
