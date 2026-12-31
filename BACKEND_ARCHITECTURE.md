# EduSphere Backend Architecture

EduSphere uses **Supabase** as its managed backend-as-a-service paired with the **React + Vite** frontend.

## Architecture Layers

```text
React + Vite Frontend (src/)
   │
   ├── AuthContext & authService.js       ──► Supabase Auth (GoTrue JWT)
   ├── profileService.js & storageService ──► public.profiles + Supabase Storage
   ├── courseService.js & learningService ──► PostgreSQL Catalog & User Progress (RLS)
   ├── assessmentService.js               ──► PostgreSQL RPC submit_quiz_assessment()
   ├── adminService.js                    ──► Admin RLS (public.user_roles + is_admin())
   └── aiService.js                       ──► Supabase Edge Function (ai-tutor) ──► Gemini API
```

## Key Design Decisions
1. **No Separate Express Server Needed:** PostgreSQL + Row Level Security handles CRUD securely from the browser via `@supabase/supabase-js`, while sensitive logic (assessment grading & external AI calls) runs in `SECURITY DEFINER` SQL RPCs and Deno Edge Functions.
2. **Graceful Offline / Pre-Migration Fallbacks:** Every frontend service degrades gracefully to `localStorage` or deterministic starter content when offline or before optional migrations are applied, while never faking server authority for admin roles or graded assessments.
3. **Least-Privilege Security:** Answer keys live in `public.question_answer_keys` with all privileges revoked from `anon` and `authenticated`; grading happens strictly inside `public.submit_quiz_assessment()`.
