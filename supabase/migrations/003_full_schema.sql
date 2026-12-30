-- =========================================================================
-- EduSphere — Milestones 3 to 7: Full Database Schema & RLS Policies
-- Run in Supabase Dashboard → SQL Editor → New query → Run
-- Safe & idempotent: can be re-run without destroying existing data.
-- =========================================================================

-- 1. COURSES (Public catalog)
CREATE TABLE IF NOT EXISTS public.courses (
  id INTEGER PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  duration TEXT,
  tag TEXT,
  color TEXT DEFAULT 'blue',
  xp_per_lesson INTEGER DEFAULT 25,
  is_published BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. MODULES
CREATE TABLE IF NOT EXISTS public.modules (
  id TEXT PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 1
);

-- 3. LESSONS
CREATE TABLE IF NOT EXISTS public.lessons (
  id TEXT PRIMARY KEY,
  course_id INTEGER NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  module_id TEXT REFERENCES public.modules(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  duration TEXT,
  summary TEXT,
  takeaways JSONB DEFAULT '[]'::jsonb,
  position INTEGER NOT NULL DEFAULT 1
);

-- 4. ENROLLMENTS (Per-user)
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active',
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, course_id)
);

-- 5. LESSON PROGRESS (Per-user)
CREATE TABLE IF NOT EXISTS public.lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

-- 6. ASSESSMENT ATTEMPTS (Per-user)
CREATE TABLE IF NOT EXISTS public.assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  goal TEXT NOT NULL,
  interest TEXT,
  level TEXT NOT NULL,
  weekly_time TEXT,
  score INTEGER,
  total_questions INTEGER,
  recommended_course_ids JSONB DEFAULT '[]'::jsonb,
  attempted_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. PROJECTS / REAL-WORLD CHALLENGES (Public catalog)
CREATE TABLE IF NOT EXISTS public.projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  skill TEXT NOT NULL,
  brief TEXT,
  difficulty TEXT NOT NULL,
  estimated_time TEXT,
  xp_reward INTEGER NOT NULL DEFAULT 60,
  color TEXT DEFAULT 'mint',
  steps JSONB DEFAULT '[]'::jsonb,
  hint TEXT
);

-- 8. PROJECT SUBMISSIONS (Per-user)
CREATE TABLE IF NOT EXISTS public.project_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL,
  checked_steps JSONB DEFAULT '[]'::jsonb,
  note TEXT,
  submission_url TEXT,
  status TEXT NOT NULL DEFAULT 'in_progress',
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, project_id)
);

-- 9. AI TUTOR CHAT HISTORY (Per-user)
CREATE TABLE IF NOT EXISTS public.chat_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_id TEXT NOT NULL DEFAULT 'default',
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. USER SKILLS (Per-user)
CREATE TABLE IF NOT EXISTS public.user_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_name TEXT NOT NULL,
  proficiency_level TEXT NOT NULL DEFAULT 'Beginner',
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, skill_name)
);

-- 11. ACHIEVEMENTS (Per-user)
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, title)
);

-- =========================================================================
-- ROW LEVEL SECURITY (RLS)
-- =========================================================================

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;

-- Public read-only catalog policies
DROP POLICY IF EXISTS "Public can view published courses" ON public.courses;
CREATE POLICY "Public can view published courses"
  ON public.courses FOR SELECT
  USING (is_published = TRUE);

DROP POLICY IF EXISTS "Public can view modules" ON public.modules;
CREATE POLICY "Public can view modules"
  ON public.modules FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Public can view lessons" ON public.lessons;
CREATE POLICY "Public can view lessons"
  ON public.lessons FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Public can view projects" ON public.projects;
CREATE POLICY "Public can view projects"
  ON public.projects FOR SELECT
  USING (TRUE);

-- User-scoped policies (strictly auth.uid() = user_id)
DROP POLICY IF EXISTS "Users manage own enrollments" ON public.enrollments;
CREATE POLICY "Users manage own enrollments"
  ON public.enrollments FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own lesson_progress" ON public.lesson_progress;
CREATE POLICY "Users manage own lesson_progress"
  ON public.lesson_progress FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own assessment_attempts" ON public.assessment_attempts;
CREATE POLICY "Users manage own assessment_attempts"
  ON public.assessment_attempts FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own project_submissions" ON public.project_submissions;
CREATE POLICY "Users manage own project_submissions"
  ON public.project_submissions FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own chat_history" ON public.chat_history;
CREATE POLICY "Users manage own chat_history"
  ON public.chat_history FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own user_skills" ON public.user_skills;
CREATE POLICY "Users manage own user_skills"
  ON public.user_skills FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own achievements" ON public.achievements;
CREATE POLICY "Users manage own achievements"
  ON public.achievements FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =========================================================================
-- SEED DATA (Idempotent UPSERT)
-- =========================================================================

INSERT INTO public.courses (id, slug, title, description, category, difficulty, duration, tag, color, xp_per_lesson)
VALUES
  (1, 'python-problem-solving', 'Python for Real-World Problem Solving', 'Learn core Python by building tools you can actually use.', 'Technology', 'Beginner', '6 weeks', 'Most popular', 'blue', 25),
  (2, 'ai-foundations', 'AI Foundations: From Ideas to Impact', 'Understand AI concepts and build your first intelligent solution.', 'Technology', 'Beginner', '4 weeks', 'New path', 'violet', 25),
  (3, 'workplace-communication', 'Communication for the Modern Workplace', 'Practice clear writing, presentations, and confident collaboration.', 'Career skills', 'All levels', '3 weeks', 'Career ready', 'amber', 20),
  (4, 'web-development-launch', 'Web Development: Build and Launch', 'Turn an idea into a responsive website and publish it online.', 'Technology', 'Intermediate', '8 weeks', 'Project based', 'teal', 30)
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  difficulty = EXCLUDED.difficulty,
  duration = EXCLUDED.duration,
  tag = EXCLUDED.tag,
  color = EXCLUDED.color,
  xp_per_lesson = EXCLUDED.xp_per_lesson;

INSERT INTO public.projects (id, title, skill, brief, difficulty, estimated_time, xp_reward, color, hint)
VALUES
  ('ch-expense', 'Build a personal expense tracker', 'Python · Logic · Data handling', 'Create a simple tool that lets someone log daily expenses by category, calculates totals, and flags when they cross a weekly budget.', 'Beginner', '2–3 hours', 120, 'mint', 'Start with a Python dictionary mapping category names to running totals.'),
  ('ch-misinfo', 'Spot misleading information online', 'Digital literacy · Critical thinking', 'Pick one viral headline or forwarded message and evaluate whether it is credible using a structured fact-checking checklist.', 'All levels', '30 minutes', 60, 'peach', 'Read laterally: search the claim across independent reputable sources.'),
  ('ch-planner', 'Design a simple study planner', 'Problem solving · Product thinking', 'Design a realistic one-week study plan that balances learning, active practice, and rest.', 'Beginner', '1–2 hours', 90, 'lavender', 'Consistency over 5 short days beats one exhausting marathon day.')
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  skill = EXCLUDED.skill,
  brief = EXCLUDED.brief,
  difficulty = EXCLUDED.difficulty,
  estimated_time = EXCLUDED.estimated_time,
  xp_reward = EXCLUDED.xp_reward,
  color = EXCLUDED.color,
  hint = EXCLUDED.hint;
