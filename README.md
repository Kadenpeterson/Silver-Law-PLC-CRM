# Silver Law PLC — Tax Controversy CRM

A full-featured case management system for Silver Law PLC's tax controversy practice.

## Features

- **Matter Management** — 14 matter types: IRS Audit, Collections, Appeals, Liens, Levies, CDP/CDP-EH Appeals, Penalty Abatement, Tax Court, FOIA, Innocent Spouse, ERC Claims, Penalty Abatement Protest, ERC Claim Protest
- **Contact Management** — Individual clients, business entities, and referral source tracking
- **Deadline Tracker** — CSED, ASED, RSED, response deadlines, CDP filing deadlines, protest deadlines — with urgency color-coding (overdue/critical/warning/ok)
- **Document Management** — Organized by category: IRS Communications, Client Communications, Account Transcripts, POAs, Representation & Intake, Tax Returns, Court Filings, FOIA, Notices, Financial Records, General
- **Communication Log** — Log all IRS and client phone calls, letters, emails, faxes with IRS form/letter numbers and tracking numbers
- **Task Management** — Create and assign tasks to attorneys, EAs, and legal assistants
- **Role-Based Access** — Admin, Attorney, Enrolled Agent, Legal Assistant, and Client roles
- **Client Portal** — Clients can view their matter status and shared documents
- **Staff Management** — Add and manage all team members (6 attorneys, 3 EAs, 6 legal assistants)

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up the database
```bash
npx prisma migrate dev
```

### 3. Create your first admin user
```bash
npx tsx scripts/create-admin.ts
```

Or use the seed API endpoint (remove after setup):
```bash
curl -X POST http://localhost:3000/api/seed \
  -H "Content-Type: application/json" \
  -d '{"name":"Your Name","email":"you@silverlawplc.com","password":"yourpassword"}'
```

### 4. Start the server
```bash
npm run dev         # development
npm run build && npm start   # production
```

Open [http://localhost:3000](http://localhost:3000).

## Running for Your Team

Run on a shared server in your office. All 15 staff connect via browser at `http://[server-ip]:3000`.

## Backing Up

Back up these two things regularly:
1. **Database**: `prisma/dev.db` — all client and matter data
2. **Documents**: `uploads/` folder — all uploaded files

## Moving to the Web (Cloud Hosting)

1. Set up a PostgreSQL database (Neon, Supabase, Railway, etc.)
2. Update `DATABASE_URL` in `.env`
3. Change `prisma/schema.prisma` datasource provider to `"postgresql"`
4. Run `npx prisma migrate deploy`
5. Deploy to Vercel, Railway, or any Node.js host

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Prisma 7** + SQLite (upgradeable to PostgreSQL)
- **NextAuth v5** (JWT sessions, role-based access)
- **Tailwind CSS** + Radix UI components
- **bcryptjs** for password hashing
