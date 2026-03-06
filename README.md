# AI Resume & Job Application Tracker

A full-stack SaaS web app that helps job seekers optimize their applications using AI.

## Features

- **AI Resume Rewriter** — Paste a job description and your resume; AI rewrites it to match
- **Application Tracker** — Track all job applications in one dashboard
- **Cover Letter Feedback** — Get AI-powered feedback on cover letters
- **Job Search Analytics** — Visualize response rates, application trends, and more
- **Subscription Billing** — Stripe-powered monthly plans

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | PostgreSQL (Supabase) |
| AI | Anthropic Claude API |
| Auth | Clerk |
| Payments | Stripe |
| Hosting | Vercel (frontend) + Railway (backend) |

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database (or Supabase account)
- Anthropic API key
- Clerk account
- Stripe account

### Installation

```bash
# Install all dependencies
npm run install:all

# Copy environment files
cp server/.env.example server/.env
cp client/.env.example client/.env

# Fill in your API keys in both .env files

# Run database migrations
cd server && npm run db:migrate

# Start development
cd .. && npm run dev
```

The app will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## Environment Variables

### Server (`server/.env`)
- `DATABASE_URL` — PostgreSQL connection string
- `ANTHROPIC_API_KEY` — Claude API key
- `CLERK_SECRET_KEY` — Clerk backend key
- `STRIPE_SECRET_KEY` — Stripe secret key
- `STRIPE_WEBHOOK_SECRET` — Stripe webhook signing secret
- `CLIENT_URL` — Frontend URL for CORS

### Client (`client/.env`)
- `VITE_API_URL` — Backend API URL
- `VITE_CLERK_PUBLISHABLE_KEY` — Clerk frontend key
- `VITE_STRIPE_PUBLISHABLE_KEY` — Stripe publishable key

## Deployment

### Frontend (Vercel)
1. Connect your GitHub repo to Vercel
2. Set root directory to `client`
3. Add environment variables
4. Deploy

### Backend (Railway)
1. Connect your GitHub repo to Railway
2. Set root directory to `server`
3. Add environment variables and PostgreSQL plugin
4. Deploy

## License

MIT
