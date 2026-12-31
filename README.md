# EduSphere — Learn. Apply. Grow.

An AI-powered educational and personalized learning platform built with **React**, **Vite**, and **Supabase**.

Central learning journey: **Assess → Learn → Practice → Build → Demonstrate**.

## Implemented Features
- **Authentication & Student Profiles:** Sign up (with confirm password & education level), login, logout, email verification resend, forgot/reset password, password updates, avatar uploads (`avatars` Storage bucket), and `public.profiles` sync.
- **Database-Backed Catalog & Progress:** Published courses, modules, lessons, enrollments, lesson progress, skills, and achievements backed by PostgreSQL + RLS with graceful offline fallbacks.
- **LMS & Low-Internet Learning:** Lesson summaries, takeaways, quick checks, downloadable `.md` notes, offline note bookmarks, and PWA web manifest.
- **Smart Learning Engine & Server-Side Quiz Grading:** Diagnostic quizzes graded securely on the database server via `public.submit_quiz_assessment()` (answer keys never sent to student browsers before submission) that generate personalized `learning_paths`.
- **EduSphere AI Tutor:** Live Gemini-powered study assistant via secure Supabase Edge Function (`supabase/functions/ai-tutor/index.ts`) supporting English, Hindi, and Hinglish with database-persisted chat history.
- **Real-World Project Lab & Career Bridge:** Checklists, starter hints, private file uploads (`project-submissions` bucket + signed URLs), mentor review workflow (`AdminView` gated by `public.user_roles`), and career direction matching.

## Documentation
- [Backend Architecture](BACKEND_ARCHITECTURE.md)
- [Database Schema & Migrations](DATABASE_SCHEMA.md)
- [API & Service Reference](API_DOCUMENTATION.md)
- [Security & RLS Guide](SECURITY.md)
- [Deployment Guide](DEPLOYMENT.md)

## Quick Start
```powershell
cd edusphere
npm install
npm run dev
```
See [DEPLOYMENT.md](DEPLOYMENT.md) for the complete Supabase migration order (`002`–`007`) and Vercel production steps.
