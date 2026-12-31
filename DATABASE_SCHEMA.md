# EduSphere Database Schema

Migrations are located in `supabase/migrations/` and designed to be **non-destructive and idempotent** (`IF NOT EXISTS`, `ADD COLUMN IF NOT EXISTS`, `ON CONFLICT DO UPDATE`).

## Migration Order
1. `002_milestone2_profiles.sql` — `public.profiles`, `set_updated_at()`, `handle_new_user()`, `on_auth_user_created`
2. `003_full_schema.sql` — Core tables + seed courses and projects
3. `004_grant_permissions.sql` — Least-privilege `GRANT` statements for `anon` and `authenticated`
4. `005_backend_foundation.sql` — `user_roles`, `is_admin()`, `categories`, `assessments`, `questions`, `question_answer_keys`, `assessment_answers`, `learning_paths`, `learning_path_items`, `chat_conversations`, performance indexes
5. `006_storage_and_scoring.sql` — Storage buckets & policies (`avatars`, `course-thumbnails`, `course-resources`, `project-submissions`), hardened `assessment_attempts` RLS, admin policies, and `public.submit_quiz_assessment(UUID, JSONB)` RPC
6. `007_seed_content_and_assessments.sql` — Seed `modules`, `lessons`, diagnostic `assessments`, `questions`, and protected `question_answer_keys`

## Core Table Groups
- **Identity & Roles:** `profiles`, `user_roles`
- **Public Catalog:** `categories`, `courses`, `modules`, `lessons`, `projects`
- **Student Progress:** `enrollments`, `lesson_progress`, `project_submissions`, `user_skills`, `achievements`
- **Smart Learning & Grading:** `assessments`, `questions`, `question_answer_keys` *(admin/RPC only)*, `assessment_attempts`, `assessment_answers`, `learning_paths`, `learning_path_items`
- **AI Tutor:** `chat_conversations`, `chat_history`
