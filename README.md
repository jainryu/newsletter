# NewsletterAI

A personalized, AI-powered newsletter app. Add topics you care about, and NewsletterAI fetches relevant articles and composes a digest for you — on a schedule or on demand. Ask follow-up questions about anything in your newsletter using the built-in chat.

## Features

- **Personalized interests** — add any topic (e.g. "AI research", "NBA", "climate policy")
- **AI-generated digests** — articles are curated and summarized using Claude
- **Flexible scheduling** — daily or weekly delivery at a configurable hour
- **On-demand generation** — generate a new edition any time with one click
- **Newsletter chat** — ask questions about your latest edition, answered by Claude with citations
- **Authentication** — email/password accounts, sessions via NextAuth.js

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Database | SQLite via Prisma 7 + `better-sqlite3` |
| Auth | NextAuth.js v4 (credentials provider) |
| AI | Anthropic Claude (`claude-sonnet-4-6`, `claude-haiku-4-5`) |
| Scheduler | `node-cron` via custom Node server |

## Getting Started

### Prerequisites

- Node.js 18+
- An [Anthropic API key](https://console.anthropic.com/)

### Installation

```bash
git clone <repo-url>
cd newsletter
npm install
```

### Environment Variables

Create a `.env.local` file in the project root:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<any-long-random-string>

ANTHROPIC_API_KEY=sk-ant-...
```

Generate a secret with: `openssl rand -base64 32`

### Database Setup

```bash
npm run db:migrate
```

This creates `dev.db` (SQLite) and runs all Prisma migrations.

### Development

```bash
npm run dev
```

Starts the custom Node server (`server.ts`) which runs both Next.js and the cron scheduler on `http://localhost:3000`.

To run Next.js only (no cron):

```bash
npm run dev:next
```

## Project Structure

```
app/
  (auth)/           # Login and register pages
  api/              # API routes
    auth/           # NextAuth + register endpoint
    interests/      # CRUD for user interests
    newsletters/    # List, fetch, and generate editions
    schedule/       # Read/update delivery schedule
    chat/           # Q&A endpoint
  dashboard/        # Main app page
components/
  InterestPanel     # Add/remove interests
  ScheduleSettings  # Configure delivery cadence and hour
  NewsletterFeed    # List of newsletter editions
  NewsletterCard    # Single edition with expandable articles
  ArticleCard       # Individual article summary
  ChatPanel         # Ask questions about today's news
lib/
  prisma.ts         # PrismaClient singleton
  auth.ts           # NextAuth options
  claude.ts         # AI functions (curate articles, generate intro, answer questions)
  scheduler.ts      # node-cron job
prisma/
  schema.prisma     # Database schema
server.ts           # Custom server entry point
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with cron scheduler |
| `npm run dev:next` | Start Next.js only (no cron) |
| `npm run build` | Build for production |
| `npm start` | Run production server |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:studio` | Open Prisma Studio (database GUI) |

## How It Works

1. **Interests** — stored per user in the database
2. **Generation** — when triggered (manually or by cron), Claude generates 5 articles per interest topic, then writes a short intro tying them together
3. **Scheduling** — the cron job runs every hour, checks which users have a schedule matching the current time, and generates their edition automatically
4. **Chat** — questions are answered by Claude using the user's latest edition articles as context

## Data Storage

All data is stored locally in `dev.db` (SQLite). You can inspect it with:

```bash
npm run db:studio
# or
sqlite3 dev.db
```

## Deployment

This app requires a persistent Node.js server due to the custom server and cron scheduler — it is **not compatible with serverless platforms like Vercel**.

Recommended platforms: **Railway**, **Render**, or **Fly.io**.

Before deploying, migrate the database from SQLite to a hosted solution such as PostgreSQL (Railway/Supabase/Neon) or Turso (hosted SQLite). Update the Prisma adapter and `DATABASE_URL` accordingly, then set all required environment variables on the platform.
