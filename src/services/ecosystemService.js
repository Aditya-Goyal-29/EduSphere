import { supabase } from '../lib/supabaseClient';

// -------------------- Lesson Bookmarks (M4) --------------------
export async function fetchBookmarks(userId) {
  if (!userId) return [];
  try {
    const { data, error } = await supabase
      .from('lesson_bookmarks')
      .select('lesson_id')
      .eq('user_id', userId);
    if (error || !Array.isArray(data)) return [];
    return data.map((r) => r.lesson_id);
  } catch {
    return [];
  }
}

export async function toggleBookmarkInDb(userId, courseId, lessonId, shouldBookmark) {
  if (!userId || !lessonId) return false;
  try {
    if (shouldBookmark) {
      const { error } = await supabase.from('lesson_bookmarks').upsert(
        { user_id: userId, course_id: courseId, lesson_id: lessonId },
        { onConflict: 'user_id,lesson_id' }
      );
      return !error;
    }
    const { error } = await supabase
      .from('lesson_bookmarks')
      .delete()
      .eq('user_id', userId)
      .eq('lesson_id', lessonId);
    return !error;
  } catch {
    return false;
  }
}

// -------------------- Server XP Ledger & Leaderboard (M11) --------------------
export async function fetchServerXpTotal(userId) {
  if (!userId) return null;
  try {
    const { data, error } = await supabase
      .from('xp_transactions')
      .select('xp_amount')
      .eq('user_id', userId);
    if (error || !Array.isArray(data)) return null;
    return data.reduce((sum, row) => sum + (row.xp_amount || 0), 0);
  } catch {
    return null;
  }
}

export async function fetchLeaderboard(limit = 10) {
  try {
    const { data, error } = await supabase.rpc('get_leaderboard', { p_limit: limit });
    if (error || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

// -------------------- In-App Notifications (M14) --------------------
export async function fetchNotifications(userId) {
  if (!userId) return [];
  try {
    const { data, error } = await supabase
      .from('notifications')
      .select('id, type, title, body, read_at, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);
    if (error || !Array.isArray(data)) return [];
    return data;
  } catch {
    return [];
  }
}

export async function markNotificationRead(userId, notificationId) {
  if (!userId || !notificationId) return false;
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('id', notificationId)
      .eq('user_id', userId);
    return !error;
  } catch {
    return false;
  }
}

export async function markAllNotificationsRead(userId) {
  if (!userId) return false;
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('user_id', userId)
      .is('read_at', null);
    return !error;
  } catch {
    return false;
  }
}

// -------------------- Career / Resume Profile (M12) --------------------
export async function fetchResume(userId) {
  if (!userId) return null;
  try {
    const { data, error } = await supabase
      .from('resumes')
      .select('headline, target_role, bio, github_url, linkedin_url, portfolio_public, updated_at')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return null;
    return data;
  } catch {
    return null;
  }
}

export async function saveResume(userId, resume) {
  if (!userId) return { synced: false };
  try {
    const { error } = await supabase.from('resumes').upsert(
      {
        user_id: userId,
        headline: resume.headline?.trim() || null,
        target_role: resume.target_role?.trim() || null,
        bio: resume.bio?.trim() || null,
        github_url: resume.github_url?.trim() || null,
        linkedin_url: resume.linkedin_url?.trim() || null,
        portfolio_public: Boolean(resume.portfolio_public),
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id' }
    );
    return { synced: !error, error: error?.message };
  } catch (err) {
    return { synced: false, error: err?.message };
  }
}

// -------------------- AI Content Generator (M9) --------------------
export async function generateStudyContent({ topic, mode = 'quiz', language = 'EN', level = 'Beginner' }) {
  try {
    const { data, error } = await supabase.functions.invoke('generate-quiz', {
      body: { topic, mode, language, level }
    });
    if (!error && data?.data) {
      return { mode, topic, data: data.data, live: true };
    }
  } catch {
    // Graceful local fallback below
  }

  if (mode === 'flashcards') {
    return {
      mode,
      topic,
      live: false,
      data: {
        items: [
          { front: `What is ${topic}?`, back: `A core concept applied by breaking problems into clear steps and verifying outcomes.` },
          { front: `Why learn ${topic}?`, back: `It builds practical, transferable capability you can demonstrate in projects.` },
          { front: `Common beginner mistake`, back: `Reading passively without writing a small hands-on example.` },
          { front: `Quick mastery tip`, back: `Explain ${topic} in 2 simple sentences and build one tiny demo.` }
        ]
      }
    };
  }

  if (mode === 'summary') {
    return {
      mode,
      topic,
      live: false,
      data: {
        title: `${topic} — Quick Study Summary`,
        bullets: [
          `Start with the real problem ${topic} solves before memorizing terms.`,
          'Focus on core patterns first, then layer edge cases.',
          'Test your understanding with 1 small practical exercise.',
          'Deploy the generate-quiz Edge Function for custom live AI summaries.'
        ],
        nextStep: `Try building a 15-minute mini example using ${topic}.`
      }
    };
  }

  return {
    mode: 'quiz',
    topic,
    live: false,
    data: {
      items: [
        {
          question: `What is the best first step when learning ${topic}?`,
          options: ['Break it into small fundamentals and practice', 'Skip examples', 'Memorize blindly', 'Avoid testing'],
          answerIndex: 0,
          explanation: 'Active practice on small fundamentals builds lasting understanding.'
        },
        {
          question: `How do you prove you understand ${topic}?`,
          options: ['Build a small working example', 'Only watch videos', 'Copy code unread', 'Skip reflection'],
          answerIndex: 0,
          explanation: 'Applying a concept in a small project reveals gaps and demonstrates real skill.'
        }
      ]
    }
  };
}

// -------------------- Admin CMS Helper (M13) --------------------
export async function upsertCourseAsAdmin(course) {
  const { data, error } = await supabase
    .from('courses')
    .upsert(
      {
        id: Number(course.id),
        slug: course.slug || course.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        title: course.title.trim(),
        description: course.description.trim(),
        category: course.category || 'Technology',
        difficulty: course.difficulty || 'Beginner',
        duration: course.duration || '4 weeks',
        tag: course.tag || 'New path',
        color: course.color || 'blue',
        xp_per_lesson: Number(course.xp_per_lesson) || 25,
        is_published: course.is_published !== false,
        published: course.is_published !== false
      },
      { onConflict: 'id' }
    )
    .select('*')
    .maybeSingle();

  if (error) throw new Error(error.message || 'Unable to save course.');
  return data;
}
