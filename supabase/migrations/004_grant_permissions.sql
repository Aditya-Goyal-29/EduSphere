-- =========================================================================
-- EduSphere — Fix 403 "permission denied for table ..." errors
-- Run this in Supabase Dashboard → SQL Editor → New query → Run
-- Grants role-level table privileges so Row Level Security (RLS) policies
-- can enforce per-user access cleanly.
-- =========================================================================

-- Ensure authenticated & anon roles can use the public schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Public read-only catalog tables
GRANT SELECT ON public.courses, public.modules, public.lessons, public.projects
  TO anon, authenticated;

-- User-owned tables (row access is strictly filtered by RLS auth.uid() = id / user_id)
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.enrollments,
  public.lesson_progress,
  public.assessment_attempts,
  public.project_submissions,
  public.chat_history,
  public.user_skills,
  public.achievements
TO authenticated;
