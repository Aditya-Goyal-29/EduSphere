-- =========================================================================
-- EduSphere — Phase 1: Backend Foundation (Non-Destructive Migration)
-- Review carefully before running in Supabase Dashboard → SQL Editor.
-- Does NOT drop, truncate, or modify any existing user rows or triggers.
-- =========================================================================

-- 1. USER ROLES (Trusted RBAC — students cannot grant themselves admin)
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('student', 'instructor', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, role)
);

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = auth.uid()
      AND role = 'admin'
  );
$$;

-- 2. CATEGORIES (Normalized course categories)
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Safe additive columns on existing tables
ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS short_description TEXT,
  ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT TRUE;

ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS instructions TEXT,
  ADD COLUMN IF NOT EXISTS published BOOLEAN DEFAULT TRUE;

ALTER TABLE public.project_submissions
  ADD COLUMN IF NOT EXISTS feedback TEXT,
  ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;

-- 3. ASSESSMENTS & PROTECTED ANSWER KEYS
CREATE TABLE IF NOT EXISTS public.assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  course_id INTEGER REFERENCES public.courses(id) ON DELETE SET NULL,
  topic TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'Beginner',
  duration_minutes INTEGER DEFAULT 10,
  published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES public.assessments(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL DEFAULT 'mcq' CHECK (question_type IN ('mcq', 'true_false', 'short_answer')),
  options JSONB DEFAULT '[]'::jsonb,
  explanation TEXT,
  points INTEGER NOT NULL DEFAULT 1,
  position INTEGER NOT NULL DEFAULT 1
);

-- Separate table strictly blocked from student SELECT (protects answer keys!)
CREATE TABLE IF NOT EXISTS public.question_answer_keys (
  question_id UUID PRIMARY KEY REFERENCES public.questions(id) ON DELETE CASCADE,
  correct_answer TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.assessment_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES public.assessment_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES public.questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  selected_answer TEXT,
  is_correct BOOLEAN,
  awarded_points INTEGER DEFAULT 0,
  UNIQUE (attempt_id, question_id)
);

-- 4. PERSONALIZED LEARNING PATHS
CREATE TABLE IF NOT EXISTS public.learning_paths (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.learning_path_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  learning_path_id UUID NOT NULL REFERENCES public.learning_paths(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  topic TEXT,
  item_type TEXT NOT NULL DEFAULT 'lesson' CHECK (item_type IN ('lesson', 'course', 'practice', 'project')),
  position INTEGER NOT NULL DEFAULT 1,
  completed BOOLEAN NOT NULL DEFAULT FALSE
);

-- 5. NORMALIZED AI CONVERSATIONS
CREATE TABLE IF NOT EXISTS public.chat_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT 'New study chat',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- INDEXES FOR PERFORMANCE
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_questions_assessment_id ON public.questions(assessment_id);
CREATE INDEX IF NOT EXISTS idx_assessment_answers_attempt_id ON public.assessment_answers(attempt_id);
CREATE INDEX IF NOT EXISTS idx_learning_paths_user_id ON public.learning_paths(user_id);
CREATE INDEX IF NOT EXISTS idx_learning_path_items_path_id ON public.learning_path_items(learning_path_id);
CREATE INDEX IF NOT EXISTS idx_chat_conversations_user_id ON public.chat_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON public.enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user_id ON public.lesson_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_history_user_id ON public.chat_history(user_id);

-- =========================================================================
-- ROW LEVEL SECURITY (SEPARATE SELECT / INSERT / UPDATE / DELETE POLICIES)
-- =========================================================================
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_answer_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_paths ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_path_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;

-- user_roles: Users can read ONLY their own roles; ONLY admins can modify roles
DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;
CREATE POLICY "Users can view own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;
CREATE POLICY "Admins manage roles"
  ON public.user_roles FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- categories: Public read; Admin write
DROP POLICY IF EXISTS "Public can view categories" ON public.categories;
CREATE POLICY "Public can view categories"
  ON public.categories FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admins manage categories" ON public.categories;
CREATE POLICY "Admins manage categories"
  ON public.categories FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- assessments & questions: Public read published; Admin write
DROP POLICY IF EXISTS "Public can view published assessments" ON public.assessments;
CREATE POLICY "Public can view published assessments"
  ON public.assessments FOR SELECT
  USING (published = TRUE);

DROP POLICY IF EXISTS "Admins manage assessments" ON public.assessments;
CREATE POLICY "Admins manage assessments"
  ON public.assessments FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Authenticated can view published questions" ON public.questions;
CREATE POLICY "Authenticated can view published questions"
  ON public.questions FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.assessments a
      WHERE a.id = questions.assessment_id AND a.published = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins manage questions" ON public.questions;
CREATE POLICY "Admins manage questions"
  ON public.questions FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- question_answer_keys: ADMIN ONLY (ordinary students CANNOT read answers!)
DROP POLICY IF EXISTS "Admins only access answer keys" ON public.question_answer_keys;
CREATE POLICY "Admins only access answer keys"
  ON public.question_answer_keys FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- assessment_answers: Users can read/insert their own answers (no client UPDATE)
DROP POLICY IF EXISTS "Users read own assessment answers" ON public.assessment_answers;
CREATE POLICY "Users read own assessment answers"
  ON public.assessment_answers FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own assessment answers" ON public.assessment_answers;
CREATE POLICY "Users insert own assessment answers"
  ON public.assessment_answers FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- learning_paths: Separate user-scoped CRUD
DROP POLICY IF EXISTS "Users select own learning paths" ON public.learning_paths;
CREATE POLICY "Users select own learning paths"
  ON public.learning_paths FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own learning paths" ON public.learning_paths;
CREATE POLICY "Users insert own learning paths"
  ON public.learning_paths FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own learning paths" ON public.learning_paths;
CREATE POLICY "Users update own learning paths"
  ON public.learning_paths FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own learning paths" ON public.learning_paths;
CREATE POLICY "Users delete own learning paths"
  ON public.learning_paths FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- learning_path_items: Separate user-scoped CRUD
DROP POLICY IF EXISTS "Users select own path items" ON public.learning_path_items;
CREATE POLICY "Users select own path items"
  ON public.learning_path_items FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own path items" ON public.learning_path_items;
CREATE POLICY "Users insert own path items"
  ON public.learning_path_items FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own path items" ON public.learning_path_items;
CREATE POLICY "Users update own path items"
  ON public.learning_path_items FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own path items" ON public.learning_path_items;
CREATE POLICY "Users delete own path items"
  ON public.learning_path_items FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- chat_conversations: Separate user-scoped CRUD
DROP POLICY IF EXISTS "Users select own conversations" ON public.chat_conversations;
CREATE POLICY "Users select own conversations"
  ON public.chat_conversations FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users insert own conversations" ON public.chat_conversations;
CREATE POLICY "Users insert own conversations"
  ON public.chat_conversations FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own conversations" ON public.chat_conversations;
CREATE POLICY "Users update own conversations"
  ON public.chat_conversations FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own conversations" ON public.chat_conversations;
CREATE POLICY "Users delete own conversations"
  ON public.chat_conversations FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- =========================================================================
-- LEAST-PRIVILEGE GRANTS (Prevents 403 permission denied errors)
-- =========================================================================
GRANT SELECT ON public.categories, public.assessments TO anon, authenticated;
GRANT SELECT ON public.questions, public.user_roles TO authenticated;
GRANT SELECT, INSERT ON public.assessment_answers TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.learning_paths,
  public.learning_path_items,
  public.chat_conversations
TO authenticated;

-- Explicitly revoke question_answer_keys from anon/authenticated
REVOKE ALL ON public.question_answer_keys FROM anon;
REVOKE ALL ON public.question_answer_keys FROM authenticated;

-- =========================================================================
-- IDEMPOTENT CATEGORY SEED DATA
-- =========================================================================
INSERT INTO public.categories (name, slug, description)
VALUES
  ('Technology', 'technology', 'Programming, AI, web development, and practical digital skills.'),
  ('Career skills', 'career-skills', 'Communication, collaboration, and workplace readiness.'),
  ('Data Science', 'data-science', 'Data handling, analysis, and evidence-based thinking.'),
  ('Cybersecurity', 'cybersecurity', 'Online safety, digital literacy, and foundational security.')
ON CONFLICT (slug) DO NOTHING;
