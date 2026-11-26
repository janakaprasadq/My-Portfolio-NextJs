# Portfolio Next

A Next.js portfolio application built with React, Tailwind CSS, Prisma (PostgreSQL), NextAuth, Supabase, and Google GenAI.

## Prerequisites

- [Node.js](https://nodejs.org/) (v20 or later recommended)
- npm (comes with Node.js)
- A [PostgreSQL](https://www.postgresql.org/) database

## How to Run the Project

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory and set the required variables:

```env
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE"

# NextAuth (GitHub OAuth & Admin)
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret"
GITHUB_ID="your-github-oauth-client-id"
GITHUB_SECRET="your-github-oauth-client-secret"
ADMIN_EMAIL="your-admin-email"

# Supabase
NEXT_PUBLIC_SUPABASE_URL="your-supabase-project-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"

# Google Gemini
GEMINI_API_KEY="your-gemini-api-key"
```

### 3. Set Up the Database

Generate the Prisma client, push the schema to your database, and optionally seed initial data:

```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

### 4. Start the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the application for production |
| `npm run start` | Start the production server (run `npm run build` first) |
| `npm run lint` | Run ESLint |
