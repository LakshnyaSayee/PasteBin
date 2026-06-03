Pastebin 
A full-stack Pastebin clone built with Next.js 15, PostgreSQL, Prisma, and Auth.js. 
Share code snippets with syntax highlighting, password protection, expiry, and visibility controls.

Features

Syntax highlighting — 20+ languages powered by Prism.js
Authentication — Email/password login via Auth.js (JWT sessions)
Password-protected pastes — bcrypt-hashed, unlock gate on viewer
Expiry — Pastes auto-delete after 1h / 24h / 7d / 30d via cron job
Visibility — Public, Unlisted, or Private
Public feed — Paginated list of all public pastes
Dashboard — Manage and delete your own pastes
Raw view — Plain text endpoint for every paste
Share link — One-click copy URL

Tech Stack
Layer             Technology
Framework         Next.js15 (App Router)
Language          TypeScript
Styling           Tailwind CSS
Database          PostgreSQL
ORM               Prisma
Auth              Auth.js (NextAuth v5)
Highlighting      Prism.js
ID generation     nanoid
Passwordhashing   bcryptjs
Cron jobs         node-cron

Architecture

Client (Browser)
├── Paste Editor      — Textarea + options form
├── Paste Viewer      — Prism.js syntax highlighting
└── Dashboard         — User's paste list

Next.js API Routes
├── POST /api/paste           — Create, validate, hash password
├── GET  /api/paste/:id       — Fetch, check expiry + password
├── GET  /api/paste/:id/raw   — Plain text response
├── DELETE /api/paste/:id     — Owner-only delete
└── GET  /api/feed            — Paginated public pastes

Background
├── Cron Job   — Delete expired pastes (every hour)
└── Auth.js    — Session + JWT

Data Layer
├── PostgreSQL
└── Prisma ORM

Getting Started
Prerequisites

Node.js 18+
PostgreSQL 14+ (or a free Neon.tech cloud database)

1. Clone the repo
bashgit clone https://github.com/LakshnyaSayee/PasteBin.git
cd PasteBin
2. Install dependencies
bashnpm install
3. Set up environment variables
bashcp .env.example .env
Fill in .env:
envDATABASE_URL="postgresql://user:password@host:5432/pastebin_db"
AUTH_SECRET="your-random-secret"
NEXTAUTH_URL="http://localhost:3000"
Generate AUTH_SECRET:
bashnode -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
4. Push database schema
bashnpx prisma db push
npx prisma generate
5. Run the development server
bashnpm run dev
Open http://localhost:3000

Database Schema
model Paste {
  id         String    @id @default(cuid())
  shortId    String    @unique          // 8-char nanoid URL slug
  title      String
  content    String    @db.Text
  language   String
  visibility String                     // public | unlisted | private
  password   String?                    // bcrypt hash
  expiresAt  DateTime?
  views      Int       @default(0)
  createdAt  DateTime  @default(now())
  user       User?     @relation(...)
}

Project Structure

src/
├── app/
│   ├── api/
│   │   ├── paste/          # Create + fetch paste routes
│   │   ├── feed/           # Public feed route
│   │   └── auth/           # Auth.js + register routes
│   ├── paste/[id]/         # Paste viewer page
│   ├── dashboard/          # User dashboard
│   ├── feed/               # Public feed page
│   └── auth/               # Sign in + register pages
├── components/
│   ├── PasteEditor.tsx     # Paste creation form
│   ├── PasteViewer.tsx     # Syntax highlighted viewer
│   ├── Navbar.tsx          # Navigation
│   └── DeleteButton.tsx    # Dashboard delete button
└── lib/
    ├── prisma.ts           # Prisma client singleton
    ├── auth.ts             # Auth.js configuration
    ├── cron.ts             # Expired paste cleanup job
    └── languages.ts        # Language list + expiry parser
