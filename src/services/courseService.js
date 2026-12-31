import { supabase } from '../lib/supabaseClient';
import { courses as fallbackCourses, challenges as fallbackChallenges } from '../data/content';

const courseMetaById = Object.fromEntries(
  fallbackCourses.map((c) => [c.id, c])
);
const challengeMetaById = Object.fromEntries(
  fallbackChallenges.map((c) => [c.id, c])
);

/**
 * Fetch published courses, lessons, and projects from Supabase PostgreSQL.
 * Preserves UI icons and merges fallback quiz/steps cleanly so the dashboard
 * continues working even before migrations 003–007 are executed.
 */
export async function fetchPublishedCatalog() {
  try {
    const [coursesRes, lessonsRes, projectsRes] = await Promise.all([
      supabase
        .from('courses')
        .select('id, slug, title, description, category, difficulty, duration, tag, color, xp_per_lesson, skills, is_published')
        .eq('is_published', true)
        .order('id', { ascending: true }),
      supabase
        .from('lessons')
        .select('id, course_id, module_id, title, duration, summary, takeaways, quiz, position')
        .order('position', { ascending: true }),
      supabase
        .from('projects')
        .select('id, title, skill, brief, difficulty, estimated_time, xp_reward, color, steps, hint')
    ]);

    if (coursesRes.error || !Array.isArray(coursesRes.data) || coursesRes.data.length === 0) {
      return { courses: fallbackCourses, challenges: fallbackChallenges, fromDb: false };
    }

    const lessonsByCourse = {};
    if (!lessonsRes.error && Array.isArray(lessonsRes.data)) {
      for (const row of lessonsRes.data) {
        if (!lessonsByCourse[row.course_id]) lessonsByCourse[row.course_id] = [];
        const fallbackCourse = courseMetaById[row.course_id];
        const fallbackLesson = fallbackCourse?.lessons.find((l) => l.id === row.id);
        lessonsByCourse[row.course_id].push({
          id: row.id,
          title: row.title,
          duration: row.duration || '15 min',
          summary: row.summary || '',
          takeaways: Array.isArray(row.takeaways) && row.takeaways.length > 0
            ? row.takeaways
            : fallbackLesson?.takeaways || [],
          quiz: row.quiz || fallbackLesson?.quiz || {
            question: `What is one key idea from "${row.title}"?`,
            options: ['Apply it in a practical task', 'Skip practicing', 'Memorize without context'],
            answer: 0
          }
        });
      }
    }

    const hydratedCourses = coursesRes.data.map((row) => {
      const meta = courseMetaById[row.id] || fallbackCourses[0];
      const dbLessons = lessonsByCourse[row.id];
      return {
        id: row.id,
        slug: row.slug,
        category: row.category || meta.category,
        level: row.difficulty || meta.level,
        title: row.title,
        desc: row.description,
        duration: row.duration || meta.duration,
        color: row.color || meta.color,
        icon: meta.icon,
        tag: row.tag || meta.tag,
        skills: Array.isArray(row.skills) && row.skills.length > 0 ? row.skills : meta.skills,
        xpPerLesson: row.xp_per_lesson ?? meta.xpPerLesson,
        lessons: dbLessons && dbLessons.length > 0 ? dbLessons : meta.lessons
      };
    });

    let hydratedChallenges = fallbackChallenges;
    if (!projectsRes.error && Array.isArray(projectsRes.data) && projectsRes.data.length > 0) {
      hydratedChallenges = projectsRes.data.map((row) => {
        const meta = challengeMetaById[row.id] || fallbackChallenges[0];
        return {
          id: row.id,
          title: row.title,
          skill: row.skill,
          time: row.estimated_time || meta.time,
          difficulty: row.difficulty,
          reward: `${row.xp_reward ?? meta.xp} XP`,
          xp: row.xp_reward ?? meta.xp,
          icon: meta.icon,
          color: row.color || meta.color,
          brief: row.brief || meta.brief,
          steps: Array.isArray(row.steps) && row.steps.length > 0 ? row.steps : meta.steps,
          hint: row.hint || meta.hint
        };
      });
    }

    return { courses: hydratedCourses, challenges: hydratedChallenges, fromDb: true };
  } catch {
    return { courses: fallbackCourses, challenges: fallbackChallenges, fromDb: false };
  }
}

export async function unenrollCourseInDb(userId, courseId) {
  if (!userId || !courseId) return;
  try {
    await supabase
      .from('enrollments')
      .delete()
      .eq('user_id', userId)
      .eq('course_id', courseId);
  } catch {
    // Silent fallback
  }
}
