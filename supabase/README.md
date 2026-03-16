# Supabase Setup Instructions

## Prerequisites

- [Supabase CLI](https://supabase.com/docs/guides/cli) installed
- Docker Desktop running (for local development)

## Local Development Setup

### 1. Initialize Supabase Locally

```bash
# Initialize Supabase in the project
supabase init

# Start the local Supabase stack (PostgreSQL, Auth, Storage, etc.)
supabase start
```

This will start:
- PostgreSQL database on `localhost:54322`
- Supabase Studio on `http://localhost:54323`
- Inbucket (email testing) on `http://localhost:54324`
- API Gateway on `http://localhost:54321`

### 2. Apply Database Migrations

```bash
# Run the initial schema migration
supabase db push
```

This applies the schema defined in `migrations/20260313000000_initial_schema.sql`:
- Creates all tables per DATA_MODEL.md
- Enables Row Level Security (RLS) on all tables
- Creates indexes for performance
- Sets up CASCADE deletion rules

### 3. Get Local Credentials

```bash
# Display local Supabase credentials
supabase status
```

Copy the following values to your `.env.local`:
- `API URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `service_role key` → `SUPABASE_SERVICE_ROLE_KEY`

### 4. Create Storage Buckets

```bash
# Create the ingestion-artifacts bucket for user uploads
supabase storage create ingestion-artifacts --public false

# Verify bucket creation
supabase storage list
```

## Production Deployment

### 1. Create Supabase Project

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Create a new project
3. Wait for the database to initialize

### 2. Link Local Project to Remote

```bash
# Link to your Supabase project
supabase link --project-ref <your-project-ref>

# Push migrations to production
supabase db push
```

### 3. Create Storage Buckets (Production)

Via Supabase Dashboard:
1. Navigate to Storage → Buckets
2. Create `ingestion-artifacts` bucket
3. Set to **Private** (RLS enabled)
4. Apply RLS policies to restrict access to `auth.uid() = user_id`

### 4. Update Environment Variables

Update `.env.local` (or Vercel environment variables) with production credentials:
- `NEXT_PUBLIC_SUPABASE_URL` from project settings
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` from project API settings
- `SUPABASE_SERVICE_ROLE_KEY` from project API settings (keep secret!)

## Database Schema Verification

### Check Tables

```sql
-- Via Supabase Studio SQL Editor
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

Expected tables:
- `users`
- `projects`
- `business_ideas`
- `market_research`
- `branding_profiles`
- `branding_assets`
- `tech_stacks`
- `project_integrations`
- `project_skills`
- `final_outputs`

### Verify RLS Policies

```sql
-- Check RLS is enabled
SELECT tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public';
```

All tables should show `rowsecurity = true`.

## Testing Authentication

Per TECH_STACK.md, authentication is strictly limited to:
- **Magic Link** (email-based passwordless login)
- **Email & Password**

OAuth providers are **strictly forbidden** per GOVERNANCE.md.

### Create Test User

```bash
# Via Supabase Studio → Authentication → Users
# Click "Add User" → Create with email/password
```

Or programmatically:

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // Use service role for admin operations
)

await supabase.auth.admin.createUser({
  email: 'your-email@example.com',
  password: 'secure-password',
  email_confirm: true
})
```

## Troubleshooting

### Reset Local Database

```bash
# Stop Supabase
supabase stop

# Reset database (deletes all data!)
supabase db reset

# Restart
supabase start
```

### View Logs

```bash
# PostgreSQL logs
supabase logs postgres

# Auth logs
supabase logs auth
```

## Architecture Notes

### Single-Player Zero-Trust

Per MISSION.md, this is a **strictly single-player internal tool**. RLS policies enforce:
- All data is locked to `auth.uid() = user_id`
- No multi-tenant RBAC
- No shared projects or collaboration features

### Cascade Deletions

All foreign keys use `ON DELETE CASCADE`:
- Deleting a user → wipes all projects
- Deleting a project → purges all related data (ideas, research, branding, outputs)

**Note:** Storage bucket artifacts must be cleaned up via Supabase Edge Functions (not yet implemented).

### Storage Strategy

Per GOVERNANCE.md and TECH_STACK.md:
- Database stores **full HTTPS URLs**, not relative paths
- Column naming: `*_url` (e.g., `voice_note_url`, `firebase_url`)
- Supabase Storage bucket: `ingestion-artifacts`
- Firebase Storage bucket: `brand-assets-prod`
