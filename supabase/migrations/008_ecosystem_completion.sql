-- =========================================================================
-- EduSphere — Ecosystem Completion (Milestones 4, 11, 12, 13, 14)
-- Non-destructive & idempotent: preserves all existing rows & triggers.
-- Run in Supabase Dashboard → SQL Editor → New query → Run
-- =========================================================================

-- 1. LESSON BOOKMARKS (Synced across Web & Mobile)
CREATE TABLE IF NOT EXISTS public.lesson_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

-- 2. SERVER-VALIDATED XP LEDGER (Anti-cheat: clients cannot INSERT/UPDATE!)
CREATE TABLE IF NOT EXISTS public.xp_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL CHECK (source_type IN ('lesson', 'project', 'assessment', 'achievement')),
  source_id TEXT NOT NULL,
  xp_amount INTEGER NOT NULL CHECK (xp_amount > 0 AND xp_amount <= 500),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, source_type, source_id)
);

-- 3. IN-APP NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'course_update', 'project_feedback', 'achievement', 'reminder')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. CAREER / RESUME PROFILE
CREATE TABLE IF NOT EXISTS public.resumes (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  headline TEXT,
  target_role TEXT,
  bio TEXT,
  github_url TEXT,
  linkedin_url TEXT,
  portfolio_public BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================================================================
-- INDEXES
-- =========================================================================
CREATE INDEX IF NOT EXISTS idx_lesson_bookmarks_user_id ON public.lesson_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_xp_transactions_user_id ON public.xp_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id, created_at DESC);

-- =========================================================================
-- ROW LEVEL SECURITY
-- =========================================================================
ALTER TABLE public.lesson_bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;

-- lesson_bookmarks: owner CRUD
DROP POLICY IF EXISTS "Users manage own bookmarks" ON public.lesson_bookmarks;
CREATE POLICY "Users manage own bookmarks"
  ON public.lesson_bookmarks FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- xp_transactions: SELECT ONLY for students (writes strictly via SECURITY DEFINER triggers!)
DROP POLICY IF EXISTS "Users view own xp_transactions" ON public.xp_transactions;
CREATE POLICY "Users view own xp_transactions"
  ON public.xp_transactions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins view all xp_transactions" ON public.xp_transactions;
CREATE POLICY "Admins view all xp_transactions"
  ON public.xp_transactions FOR SELECT TO authenticated
  USING (public.is_admin());

-- notifications: owner SELECT / UPDATE / DELETE (inserts via triggers or admin)
DROP POLICY IF EXISTS "Users view own notifications" ON public.notifications;
CREATE POLICY "Users view own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users update own notifications" ON public.notifications;
CREATE POLICY "Users update own notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users delete own notifications" ON public.notifications;
CREATE POLICY "Users delete own notifications"
  ON public.notifications FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins create notifications" ON public.notifications;
CREATE POLICY "Admins create notifications"
  ON public.notifications FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

-- resumes: owner CRUD
DROP POLICY IF EXISTS "Users manage own resume" ON public.resumes;
CREATE POLICY "Users manage own resume"
  ON public.resumes FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =========================================================================
-- GRANTS
-- =========================================================================
GRANT SELECT, INSERT, DELETE ON public.lesson_bookmarks TO authenticated;
GRANT SELECT ON public.xp_transactions TO authenticated;
GRANT SELECT, UPDATE, DELETE ON public.notifications TO authenticated;
GRANT INSERT ON public.notifications TO authenticated; -- RLS limits to is_admin()
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resumes TO authenticated;

-- =========================================================================
-- SERVER-SIDE ANTI-CHEAT XP & NOTIFICATION TRIGGERS
-- =========================================================================

CREATE OR REPLACE FUNCTION public.handle_lesson_completed_xp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_xp INTEGER := 25;
BEGIN
  IF NEW.completed IS TRUE THEN
    SELECT COALESCE(xp_per_lesson, 25) INTO v_xp
    FROM public.courses
    WHERE id = NEW.course_id;

    INSERT INTO public.xp_transactions (user_id, source_type, source_id, xp_amount, description)
    VALUES (NEW.user_id, 'lesson', NEW.lesson_id, v_xp, 'Completed lesson ' || NEW.lesson_id)
    ON CONFLICT (user_id, source_type, source_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lesson_progress_xp ON public.lesson_progress;
CREATE TRIGGER trg_lesson_progress_xp
  AFTER INSERT OR UPDATE OF completed ON public.lesson_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_lesson_completed_xp();

CREATE OR REPLACE FUNCTION public.handle_project_submission_events()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_xp INTEGER := 60;
  v_title TEXT := 'Project';
BEGIN
  SELECT COALESCE(xp_reward, 60), COALESCE(title, 'Project')
  INTO v_xp, v_title
  FROM public.projects
  WHERE id = NEW.project_id;

  IF NEW.status IN ('completed', 'submitted', 'approved') THEN
    INSERT INTO public.xp_transactions (user_id, source_type, source_id, xp_amount, description)
    VALUES (NEW.user_id, 'project', NEW.project_id, v_xp, 'Submitted project: ' || v_title)
    ON CONFLICT (user_id, source_type, source_id) DO NOTHING;
  END IF;

  IF TG_OP = 'UPDATE' AND (
    COALESCE(OLD.feedback, '') IS DISTINCT FROM COALESCE(NEW.feedback, '')
    OR OLD.status IS DISTINCT FROM NEW.status
  ) AND NEW.reviewed_at IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, type, title, body)
    VALUES (
      NEW.user_id,
      'project_feedback',
      'Project reviewed: ' || v_title,
      'Status: ' || NEW.status || CASE WHEN NEW.feedback IS NOT NULL AND NEW.feedback <> '' THEN ' — ' || NEW.feedback ELSE '' END
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_project_submission_events ON public.project_submissions;
CREATE TRIGGER trg_project_submission_events
  AFTER INSERT OR UPDATE ON public.project_submissions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_project_submission_events();

-- Safe leaderboard RPC (no emails, UUIDs, or private fields exposed)
CREATE OR REPLACE FUNCTION public.get_leaderboard(p_limit INTEGER DEFAULT 10)
RETURNS TABLE (
  rank BIGINT,
  display_name TEXT,
  total_xp BIGINT,
  is_me BOOLEAN
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH totals AS (
    SELECT
      x.user_id,
      SUM(x.xp_amount)::BIGINT AS total_xp
    FROM public.xp_transactions x
    GROUP BY x.user_id
    ORDER BY total_xp DESC
    LIMIT GREATEST(1, LEAST(COALESCE(p_limit, 10), 25))
  )
  SELECT
    ROW_NUMBER() OVER (ORDER BY t.total_xp DESC) AS rank,
    COALESCE(NULLIF(SPLIT_PART(TRIM(p.full_name), ' ', 1), ''), 'Learner') AS display_name,
    t.total_xp,
    (t.user_id = auth.uid()) AS is_me
  FROM totals t
  LEFT JOIN public.profiles p ON p.id = t.user_id
  ORDER BY t.total_xp DESC;
$$;

REVOKE ALL ON FUNCTION public.get_leaderboard(INTEGER) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_leaderboard(INTEGER) TO authenticated;
