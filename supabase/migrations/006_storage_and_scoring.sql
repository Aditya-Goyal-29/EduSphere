-- =========================================================================
-- EduSphere — Phases 2–5: Storage Buckets, Hardened RLS, Server-Side
-- Assessment Scoring RPC & Admin RBAC Policies (Non-Destructive)
-- Review carefully, then run in Supabase Dashboard → SQL Editor → Run.
-- =========================================================================

-- 1. ADDITIVE SCHEMA ENHANCEMENTS (Safe: preserves all existing rows)
ALTER TABLE public.lessons
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS video_url TEXT,
  ADD COLUMN IF NOT EXISTS resource_url TEXT,
  ADD COLUMN IF NOT EXISTS quiz JSONB;

ALTER TABLE public.courses
  ADD COLUMN IF NOT EXISTS skills JSONB DEFAULT '[]'::jsonb;

ALTER TABLE public.assessment_attempts
  ADD COLUMN IF NOT EXISTS assessment_id UUID REFERENCES public.assessments(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS total_points INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'submitted',
  ADD COLUMN IF NOT EXISTS topic_breakdown JSONB DEFAULT '{}'::jsonb;

ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS topic TEXT DEFAULT 'General';

-- 2. HARDEN assessment_attempts RLS (prevent students from altering their scores!)
DROP POLICY IF EXISTS "Users manage own assessment_attempts" ON public.assessment_attempts;

DROP POLICY IF EXISTS "Users select own assessment_attempts" ON public.assessment_attempts;
CREATE POLICY "Users select own assessment_attempts"
  ON public.assessment_attempts FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Onboarding goal check-in insert must keep score NULL; graded quiz attempts go via RPC
DROP POLICY IF EXISTS "Users insert own plan checkins" ON public.assessment_attempts;
CREATE POLICY "Users insert own plan checkins"
  ON public.assessment_attempts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id AND score IS NULL);

DROP POLICY IF EXISTS "Admins manage all assessment_attempts" ON public.assessment_attempts;
CREATE POLICY "Admins manage all assessment_attempts"
  ON public.assessment_attempts FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Allow admins to manage catalog and review submissions
DROP POLICY IF EXISTS "Admins manage courses" ON public.courses;
CREATE POLICY "Admins manage courses"
  ON public.courses FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage modules" ON public.modules;
CREATE POLICY "Admins manage modules"
  ON public.modules FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage lessons" ON public.lessons;
CREATE POLICY "Admins manage lessons"
  ON public.lessons FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins manage projects" ON public.projects;
CREATE POLICY "Admins manage projects"
  ON public.projects FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins review all project_submissions" ON public.project_submissions;
CREATE POLICY "Admins review all project_submissions"
  ON public.project_submissions FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Update course/project grants slightly for authenticated vs admin (RLS filters writes)
GRANT INSERT, UPDATE, DELETE ON public.courses, public.modules, public.lessons, public.projects TO authenticated;

-- 3. TRUSTED SERVER-SIDE ASSESSMENT SCORING & SMART PATH GENERATOR RPC
CREATE OR REPLACE FUNCTION public.submit_quiz_assessment(
  p_assessment_id UUID,
  p_answers JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_assessment RECORD;
  v_attempt_id UUID;
  v_score INTEGER := 0;
  v_total_points INTEGER := 0;
  v_total_questions INTEGER := 0;
  v_pct INTEGER := 0;
  v_level TEXT := 'Beginner';
  v_rec_ids INTEGER[] := ARRAY[1, 2];
  v_path_id UUID;
  v_q RECORD;
  v_selected TEXT;
  v_is_correct BOOLEAN;
  v_awarded INTEGER;
  v_results JSONB := '[]'::jsonb;
  v_weak_topics TEXT[] := ARRAY[]::TEXT[];
  v_strong_topics TEXT[] := ARRAY[]::TEXT[];
  v_topic_stats JSONB := '{}'::jsonb;
  v_pos INTEGER := 1;
  v_item_title TEXT;
BEGIN
  -- 1. Enforce authenticated caller
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required to submit assessments.';
  END IF;

  -- 2. Verify published assessment exists
  SELECT id, title, topic, course_id, published
  INTO v_assessment
  FROM public.assessments
  WHERE id = p_assessment_id;

  IF NOT FOUND OR v_assessment.published IS NOT TRUE THEN
    RAISE EXCEPTION 'Assessment not found or not published.';
  END IF;

  -- 3. Insert pending attempt row (uses existing NOT NULL columns goal & level)
  INSERT INTO public.assessment_attempts (
    user_id, assessment_id, goal, interest, level, weekly_time, score, total_points, total_questions, status
  ) VALUES (
    v_user_id, p_assessment_id, 'Knowledge check', v_assessment.topic, 'Beginner', '3–5 hours', 0, 0, 0, 'grading'
  )
  RETURNING id INTO v_attempt_id;

  -- 4. Grade every question strictly on the server against question_answer_keys
  FOR v_q IN
    SELECT q.id, q.question_text, q.options, q.explanation, q.points, COALESCE(q.topic, v_assessment.topic) AS q_topic, k.correct_answer
    FROM public.questions q
    JOIN public.question_answer_keys k ON k.question_id = q.id
    WHERE q.assessment_id = p_assessment_id
    ORDER BY q.position ASC
  LOOP
    v_total_questions := v_total_questions + 1;
    v_total_points := v_total_points + v_q.points;
    v_selected := COALESCE(p_answers ->> v_q.id::text, '');
    v_is_correct := LOWER(TRIM(v_selected)) = LOWER(TRIM(v_q.correct_answer));
    v_awarded := CASE WHEN v_is_correct THEN v_q.points ELSE 0 END;
    v_score := v_score + v_awarded;

    INSERT INTO public.assessment_answers (
      attempt_id, question_id, user_id, selected_answer, is_correct, awarded_points
    ) VALUES (
      v_attempt_id, v_q.id, v_user_id, v_selected, v_is_correct, v_awarded
    )
    ON CONFLICT (attempt_id, question_id) DO NOTHING;

    IF v_is_correct THEN
      IF NOT (v_q.q_topic = ANY(v_strong_topics)) THEN
        v_strong_topics := array_append(v_strong_topics, v_q.q_topic);
      END IF;
    ELSE
      IF NOT (v_q.q_topic = ANY(v_weak_topics)) THEN
        v_weak_topics := array_append(v_weak_topics, v_q.q_topic);
      END IF;
    END IF;

    v_results := v_results || jsonb_build_array(
      jsonb_build_object(
        'question_id', v_q.id,
        'question_text', v_q.question_text,
        'topic', v_q.q_topic,
        'selected_answer', v_selected,
        'correct_answer', v_q.correct_answer,
        'is_correct', v_is_correct,
        'awarded_points', v_awarded,
        'points', v_q.points,
        'explanation', COALESCE(v_q.explanation, '')
      )
    );
  END LOOP;

  IF v_total_questions = 0 THEN
    RAISE EXCEPTION 'This assessment has no gradable questions configured yet.';
  END IF;

  -- 5. Deterministic skill classification & course recommendations
  v_pct := ROUND((v_score::NUMERIC / GREATEST(v_total_points, 1)) * 100);
  IF v_pct >= 80 THEN
    v_level := 'Advanced';
    v_rec_ids := ARRAY[4, 2];
  ELSIF v_pct >= 50 THEN
    v_level := 'Intermediate';
    v_rec_ids := ARRAY[1, 4];
  ELSE
    v_level := 'Beginner';
    v_rec_ids := ARRAY[1, 2];
  END IF;

  v_topic_stats := jsonb_build_object(
    'accuracy_pct', v_pct,
    'strong_topics', to_jsonb(v_strong_topics),
    'weak_topics', to_jsonb(v_weak_topics)
  );

  UPDATE public.assessment_attempts
  SET
    score = v_score,
    total_points = v_total_points,
    total_questions = v_total_questions,
    level = v_level,
    recommended_course_ids = to_jsonb(v_rec_ids),
    topic_breakdown = v_topic_stats,
    status = 'submitted'
  WHERE id = v_attempt_id;

  -- 6. Upsert skill proficiency for the assessment topic
  INSERT INTO public.user_skills (user_id, skill_name, proficiency_level, updated_at)
  VALUES (v_user_id, v_assessment.topic, v_level, NOW())
  ON CONFLICT (user_id, skill_name) DO UPDATE SET
    proficiency_level = EXCLUDED.proficiency_level,
    updated_at = NOW();

  -- 7. Generate & save a fresh personalized learning path from weak topics
  UPDATE public.learning_paths
  SET status = 'archived', updated_at = NOW()
  WHERE user_id = v_user_id AND status = 'active';

  INSERT INTO public.learning_paths (user_id, title, description, status)
  VALUES (
    v_user_id,
    v_assessment.title || ' — Personalized Path (' || v_level || ')',
    'Generated from your ' || v_pct || '% score to strengthen weak topics and build practical projects.',
    'active'
  )
  RETURNING id INTO v_path_id;

  FOREACH v_item_title IN ARRAY v_weak_topics
  LOOP
    INSERT INTO public.learning_path_items (learning_path_id, user_id, title, topic, item_type, position, completed)
    VALUES (v_path_id, v_user_id, 'Strengthen ' || v_item_title || ' fundamentals', v_item_title, 'lesson', v_pos, FALSE);
    v_pos := v_pos + 1;
  END LOOP;

  INSERT INTO public.learning_path_items (learning_path_id, user_id, title, topic, item_type, position, completed)
  VALUES (v_path_id, v_user_id, 'Apply skills in a hands-on challenge', v_assessment.topic, 'project', v_pos, FALSE);

  -- 8. Return full graded breakdown to caller
  RETURN jsonb_build_object(
    'attempt_id', v_attempt_id,
    'learning_path_id', v_path_id,
    'score', v_score,
    'total_points', v_total_points,
    'total_questions', v_total_questions,
    'accuracy_pct', v_pct,
    'level', v_level,
    'weak_topics', to_jsonb(v_weak_topics),
    'strong_topics', to_jsonb(v_strong_topics),
    'recommended_course_ids', to_jsonb(v_rec_ids),
    'results', v_results
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_quiz_assessment(UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_quiz_assessment(UUID, JSONB) TO authenticated;

-- 4. SUPABASE STORAGE BUCKETS & POLICIES
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', TRUE, 2097152, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('course-thumbnails', 'course-thumbnails', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp']),
  ('course-resources', 'course-resources', FALSE, 20971520, ARRAY['application/pdf', 'text/markdown', 'text/plain']),
  ('project-submissions', 'project-submissions', FALSE, 10485760, ARRAY['application/pdf', 'application/zip', 'text/plain', 'text/markdown', 'image/png', 'image/jpeg'])
ON CONFLICT (id) DO NOTHING;

-- Avatars: Public read, authenticated users manage ONLY their own {uid}/ folder
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;
CREATE POLICY "Public can view avatars"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Users upload own avatar" ON storage.objects;
CREATE POLICY "Users upload own avatar"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users update own avatar" ON storage.objects;
CREATE POLICY "Users update own avatar"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users delete own avatar" ON storage.objects;
CREATE POLICY "Users delete own avatar"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Course thumbnails & resources
DROP POLICY IF EXISTS "Public can view course thumbnails" ON storage.objects;
CREATE POLICY "Public can view course thumbnails"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'course-thumbnails');

DROP POLICY IF EXISTS "Admins manage course thumbnails" ON storage.objects;
CREATE POLICY "Admins manage course thumbnails"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'course-thumbnails' AND public.is_admin())
  WITH CHECK (bucket_id = 'course-thumbnails' AND public.is_admin());

DROP POLICY IF EXISTS "Authenticated view course resources" ON storage.objects;
CREATE POLICY "Authenticated view course resources"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'course-resources');

DROP POLICY IF EXISTS "Admins manage course resources" ON storage.objects;
CREATE POLICY "Admins manage course resources"
  ON storage.objects FOR ALL TO authenticated
  USING (bucket_id = 'course-resources' AND public.is_admin())
  WITH CHECK (bucket_id = 'course-resources' AND public.is_admin());

-- Project submissions: STRICTLY private per-user folder (+ admin review)
DROP POLICY IF EXISTS "Users view own project files" ON storage.objects;
CREATE POLICY "Users view own project files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'project-submissions'
    AND ((storage.foldername(name))[1] = auth.uid()::text OR public.is_admin())
  );

DROP POLICY IF EXISTS "Users upload own project files" ON storage.objects;
CREATE POLICY "Users upload own project files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'project-submissions' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users delete own project files" ON storage.objects;
CREATE POLICY "Users delete own project files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'project-submissions' AND (storage.foldername(name))[1] = auth.uid()::text);
