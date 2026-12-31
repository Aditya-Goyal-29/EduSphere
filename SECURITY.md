# EduSphere Security Architecture

## 1. Row Level Security (RLS)
Every exposed table in `public` has RLS enabled:
- **Catalog tables** (`courses`, `modules`, `lessons`, `projects`, `categories`, `assessments`) are read-only for visitors/students when published; writes require `public.is_admin()`.
- **User data tables** (`profiles`, `enrollments`, `lesson_progress`, `project_submissions`, `assessment_answers`, `learning_paths`, `learning_path_items`, `chat_history`, `chat_conversations`, `user_skills`, `achievements`) enforce `auth.uid() = user_id` (or `id`). Never trust a user ID sent by the client.
- **Protected answer keys** (`public.question_answer_keys`) have `REVOKE ALL` from `anon` and `authenticated` plus an admin-only RLS policy.

## 2. Server-Side Grading
- Students cannot directly `UPDATE` their own `assessment_attempts.score`.
- `public.submit_quiz_assessment(p_assessment_id, p_answers)` executes with `SECURITY DEFINER`, checks `auth.uid()`, grades answers inside PostgreSQL against `question_answer_keys`, records `assessment_attempts` + `assessment_answers`, and creates personalized `learning_paths`.

## 3. Admin Role-Based Access Control (RBAC)
- Roles are stored in `public.user_roles` (readable only by owner; modifiable only by existing admins or SQL Editor).
- `public.is_admin()` validates admin status in the database; frontend `isAdmin` state only controls UI navigation visibility.
- To grant yourself admin in SQL Editor:
  ```sql
  INSERT INTO public.user_roles (user_id, role)
  VALUES ('YOUR_USER_UUID', 'admin')
  ON CONFLICT (user_id, role) DO NOTHING;
  ```

## 4. Storage Security
- `avatars`: public read, writes restricted to `{auth.uid()}/...` (PNG/JPG/WebP, max 2 MB).
- `project-submissions`: private bucket (`public = false`); access requires signed URLs and folder ownership `(storage.foldername(name))[1] = auth.uid()::text` or `public.is_admin()`.

## 5. Secrets Hygiene
- Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` exist in `.env.local` (ignored by Git).
- `GEMINI_API_KEY` stays strictly inside Supabase Edge Function Secrets and is never placed in `VITE_*` variables.
