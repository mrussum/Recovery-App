# MeetingInsight — AI Meeting Transcript Analyzer

Turn long meeting transcripts into clear insights in seconds.

Paste any Zoom, Teams, or Google Meet transcript and instantly receive:
- Meeting summary
- Key decisions
- Action items (with assignees)
- Important discussion topics
- Follow-up tasks
- Speaker highlights

## Tech Stack

- **Frontend**: Next.js 16 (App Router) + Tailwind CSS
- **Auth**: Clerk
- **Database**: Supabase (PostgreSQL)
- **AI**: OpenAI GPT-4o
- **Payments**: Stripe
- **Deployment**: Vercel

## Pricing

- **Free**: 3 analyses/month
- **Pro**: $12/month, unlimited analyses

## Local Development

### 1. Clone and install

```bash
npm install
```

### 2. Set up environment variables

Copy `.env.local` and fill in your keys:

```bash
cp .env.local .env.local
```

Required keys:
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` — from [clerk.com](https://clerk.com)
- `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` + `SUPABASE_SERVICE_ROLE_KEY` — from [supabase.com](https://supabase.com)
- `OPENAI_API_KEY` — from [platform.openai.com](https://platform.openai.com)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` + `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` + `STRIPE_PRO_PRICE_ID` — from [stripe.com](https://stripe.com)

### 3. Set up Supabase

Run the schema in `supabase/schema.sql` in your Supabase SQL editor.

### 4. Run development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 5. Stripe webhooks (local)

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

## Deployment (Vercel)

1. Push to GitHub
2. Import to Vercel
3. Add all environment variables in Vercel dashboard
4. Set `NEXT_PUBLIC_APP_URL` to your production URL
5. Configure Stripe webhook endpoint: `https://yourdomain.com/api/webhooks/stripe`

## Project Structure

```
app/
  page.tsx              # Landing page
  layout.tsx            # Root layout with Clerk
  dashboard/            # User dashboard
  analyze/              # Transcript input page
  analyses/[id]/        # Results page
  pricing/              # Pricing page
  shared/[token]/       # Public shared analysis
  api/
    analyze/            # AI analysis endpoint
    analyses/           # CRUD for analyses
    stripe/             # Checkout + billing portal
    webhooks/stripe/    # Stripe webhook handler
    user/               # User data endpoint

components/
  layout/               # Navbar, Footer
  ui/                   # Button, Card, Badge

lib/
  supabase.ts           # Supabase clients + types
  stripe.ts             # Stripe client + helpers
  openai.ts             # OpenAI client + analysis logic
  user.ts               # User helpers
  utils.ts              # Utility functions

supabase/
  schema.sql            # Database schema
```
