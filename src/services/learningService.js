import { supabase } from '../lib/supabaseClient';

/**
 * Sync learning workspace state with Supabase PostgreSQL when
 * migration 003_full_schema.sql has been executed.
 * Gracefully returns { synced: false } if tables don't exist yet,
 * so the dashboard keeps working seamlessly with localStorage.
 */

export async function fetchLearningProgressFromDb(userId) {
  if (!userId) return { synced: false };

  try {
    const [enrollRes, lessonRes, subRes, assessRes] = await Promise.all([
      supabase.from('enrollments').select('course_id').eq('user_id', userId),
      supabase
        .from('lesson_progress')
        .select('lesson_id, completed, completed_at')
        .eq('user_id', userId)
        .eq('completed', true),
      supabase
        .from('project_submissions')
        .select('project_id, checked_steps, note, submission_url, status, feedback, submitted_at, reviewed_at')
        .eq('user_id', userId),
      supabase
        .from('assessment_attempts')
        .select('*')
        .eq('user_id', userId)
        .order('attempted_at', { ascending: false })
        .limit(1)
        .maybeSingle()
    ]);

    let subRows = subRes.data || [];
    if (subRes.error) {
      const basicSub = await supabase
        .from('project_submissions')
        .select('project_id, checked_steps, note, submission_url, status, submitted_at')
        .eq('user_id', userId);
      if (basicSub.error) {
        return { synced: false };
      }
      subRows = basicSub.data || [];
    }

    if (enrollRes.error || lessonRes.error) {
      return { synced: false };
    }

    const enrolledIds = (enrollRes.data || []).map((r) => r.course_id);
    const completedLessons = (lessonRes.data || []).map((r) => r.lesson_id);

    const challengeProgress = {};
    for (const row of subRows) {
      challengeProgress[row.project_id] = {
        checkedSteps: Array.isArray(row.checked_steps) ? row.checked_steps : [],
        note: row.note || '',
        link: row.submission_url || '',
        status: row.status || 'in_progress',
        feedback: row.feedback || '',
        completedAt: row.submitted_at,
        reviewedAt: row.reviewed_at || null
      };
    }

    const assessment = assessRes.data
      ? {
        goal: assessRes.data.goal,
        interest: assessRes.data.interest || 'Coding & Python',
        level: assessRes.data.level,
        time: assessRes.data.weekly_time || '3–5 hours',
        recommendedCourseIds: Array.isArray(assessRes.data.recommended_course_ids)
          ? assessRes.data.recommended_course_ids
          : [],
        score: assessRes.data.score,
        totalQuestions: assessRes.data.total_questions,
        completedAt: assessRes.data.attempted_at
      }
      : null;

    return {
      synced: true,
      enrolledIds,
      completedLessons,
      challengeProgress,
      assessment
    };
  } catch {
    return { synced: false };
  }
}

export async function syncEnrollmentToDb(userId, courseId) {
  if (!userId || !courseId) return;
  try {
    await supabase
      .from('enrollments')
      .upsert(
        { user_id: userId, course_id: courseId, status: 'active' },
        { onConflict: 'user_id,course_id' }
      );
  } catch {
    // Silent fallback to local state
  }
}

export async function syncLessonProgressToDb(userId, courseId, lessonId, completed) {
  if (!userId || !lessonId) return;
  try {
    if (completed) {
      await supabase.from('lesson_progress').upsert(
        {
          user_id: userId,
          course_id: courseId,
          lesson_id: lessonId,
          completed: true,
          completed_at: new Date().toISOString()
        },
        { onConflict: 'user_id,lesson_id' }
      );
    } else {
      await supabase
        .from('lesson_progress')
        .delete()
        .eq('user_id', userId)
        .eq('lesson_id', lessonId);
    }
  } catch {
    // Silent fallback to local state
  }
}

export async function syncProjectSubmissionToDb(userId, projectId, submission) {
  if (!userId || !projectId) return;
  try {
    await supabase.from('project_submissions').upsert(
      {
        user_id: userId,
        project_id: projectId,
        checked_steps: submission.checkedSteps || [],
        note: submission.note || '',
        submission_url: submission.link || '',
        status: submission.status || 'in_progress',
        submitted_at: new Date().toISOString()
      },
      { onConflict: 'user_id,project_id' }
    );
  } catch {
    // Silent fallback to local state
  }
}

export async function syncAssessmentAttemptToDb(userId, assessment) {
  if (!userId || !assessment) return;
  try {
    await supabase.from('assessment_attempts').insert({
      user_id: userId,
      goal: assessment.goal,
      interest: assessment.interest || null,
      level: assessment.level,
      weekly_time: assessment.time || null,
      score: assessment.score ?? null,
      total_questions: assessment.totalQuestions ?? null,
      recommended_course_ids: assessment.recommendedCourseIds || []
    });
  } catch {
    // Silent fallback to local state
  }
}

export async function fetchChatHistoryFromDb(userId, limit = 50) {
  if (!userId) return [];
  try {
    const { data, error } = await supabase
      .from('chat_history')
      .select('id, role, message, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(limit);

    if (error || !Array.isArray(data)) return [];
    return data.map((row) => ({
      id: row.id,
      role: row.role,
      text: row.message,
      mode: row.role === 'assistant' ? 'live-ai' : undefined,
      time: row.created_at
        ? new Date(row.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
        : ''
    }));
  } catch {
    return [];
  }
}

export async function clearChatHistoryInDb(userId) {
  if (!userId) return;
  try {
    await supabase.from('chat_history').delete().eq('user_id', userId);
  } catch {
    // Silent fallback
  }
}

export async function syncAchievementToDb(userId, { title, description }) {
  if (!userId || !title) return;
  try {
    await supabase
      .from('achievements')
      .upsert(
        { user_id: userId, title, description },
        { onConflict: 'user_id,title' }
      );
  } catch {
    // Silent fallback
  }
}

export async function syncChatMessageToDb(userId, role, message, conversationId = 'default') {
  if (!userId || !message) return;
  try {
    await supabase.from('chat_history').insert({
      user_id: userId,
      conversation_id: conversationId,
      role,
      message
    });
  } catch {
    // Silent fallback
  }
}
