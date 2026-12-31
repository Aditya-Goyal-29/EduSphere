# EduSphere Deployment Guide

## 1. Supabase Database & Functions
1. Open **Supabase Dashboard → SQL Editor** and run migrations in order:
   - `supabase/migrations/002_milestone2_profiles.sql`
   - `supabase/migrations/003_full_schema.sql`
   - `supabase/migrations/004_grant_permissions.sql`
   - `supabase/migrations/005_backend_foundation.sql`
   - `supabase/migrations/006_storage_and_scoring.sql`
   - `supabase/migrations/007_seed_content_and_assessments.sql`
2. Ensure **GEMINI_API_KEY** is set in **Supabase Dashboard → Edge Functions → Secrets**.
3. Deploy the AI Tutor Edge Function:
   ```powershell
   cd edusphere
   npx supabase functions deploy ai-tutor
   ```

## 2. Frontend Build Verification
```powershell
cd edusphere
npm install
npm run build
```

## 3. Deploy to Vercel
1. Push your repository to GitHub (verify `git status` does **not** include `.env.local` or `supabase/.temp/`).
2. Import the repository in **Vercel**:
   - **Framework Preset:** Vite
   - **Root Directory:** `edusphere`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variables in Vercel:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
4. Deploy and copy your live Vercel URL (e.g., `https://edusphere.vercel.app`).
5. In **Supabase Dashboard → Authentication → URL Configuration**, add your Vercel URL to **Site URL** and `https://your-app.vercel.app/**` to **Redirect URLs**.
