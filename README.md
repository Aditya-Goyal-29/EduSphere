# EduSphere — Learn. Apply. Grow.

An AI-powered educational and personalized learning platform built with **React**, **Vite**, and **Supabase**.

Central learning journey: **Assess → Learn → Practice → Build → Demonstrate**.

## Milestones Implemented
- **Milestone 1 — Frontend Foundation & Interactive Dashboard:** Responsive sidebar dashboard, Overview, Explore Learning, Skill Assessment, Real-World Challenges, My Progress, Community, Settings, `⌘ K` / `Ctrl + K` live search, working `EN`/`HI` toggle, and clean single topbar logout control.
- **Milestone 2 — Authentication & Profile Management:** Centralized `AuthContext`, `authService`, and `profileService` with sign up (confirm password + optional education level), login, logout, email verification & resend, forgot/reset password, change password, and `public.profiles` sync (`002_milestone2_profiles.sql`).
- **Milestone 3 — Supabase Database Integration:** Full PostgreSQL schema + RLS + seed data in `supabase/migrations/003_full_schema.sql` (`courses`, `modules`, `lessons`, `enrollments`, `lesson_progress`, `assessment_attempts`, `projects`, `project_submissions`, `chat_history`, `user_skills`, `achievements`), wired via `src/services/learningService.js` with automatic `localStorage` fallback.
- **Milestone 4 — Learning Management System:** Interactive lesson viewer, quick-check quizzes, progress bars, **save note offline**, and **download lesson notes (`.md`)**.
- **Milestone 5 — Smart Learning Engine:** Goal/interest/level/pace assessment scoring and ranked course recommendations saved to Supabase `assessment_attempts`.
- **Milestone 6 — EduSphere AI Tutor:** Modern chat UI (`src/components/AITutorView.jsx`) supporting English, Hindi, and Hinglish, connected to secure server-side Edge Function `supabase/functions/ai-tutor/index.ts` (never exposes AI API keys in frontend; includes clearly labeled *Offline Study Helper* fallback when the Edge Function isn't deployed).
- **Milestone 7 — Project Lab & Skill-to-Career Bridge:** Real-world challenge checklists, hints, evidence notes/links, skill badges, dynamic career direction matching, and copyable portfolio summary.
- **Milestone 8 — Low-Internet / PWA & Deployment Readiness:** Web app manifest (`public/manifest.json`), offline lesson note markers, and Vercel SPA config (`vercel.json`).

## Supabase Setup
1. Open **Supabase Dashboard → SQL Editor → New query** and run:
   - `supabase/migrations/002_milestone2_profiles.sql`
   - `supabase/migrations/003_full_schema.sql`
2. Configure **Authentication → URL Configuration**:
   - Site URL: `http://localhost:5173`
   - Redirect URLs: `http://localhost:5173/**`
3. *(Optional, to enable live Gemini AI responses in AI Tutor)*:
   ```powershell
   supabase functions deploy ai-tutor
   supabase secrets set GEMINI_API_KEY=your_gemini_api_key
   ```

## Run Locally
```powershell
cd edusphere
npm install
npm run dev
```

## Build & Deploy (Vercel)
```powershell
npm run build
```
Push to GitHub and import the `edusphere` folder in Vercel with `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` set as environment variables. Never commit `.env.local`.
