import { supabase } from '../lib/supabaseClient';

/**
 * Check if the signed-in user holds the `admin` role in `public.user_roles`.
 * Even if someone alters frontend state, Supabase RLS (`public.is_admin()`)
 * enforces admin authorization strictly on the database server.
 */
export async function checkIsAdmin(userId) {
  if (!userId) return false;
  try {
    const { data, error } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle();
    return !error && Boolean(data);
  } catch {
    return false;
  }
}

export async function fetchAdminSubmissions() {
  const { data, error } = await supabase
    .from('project_submissions')
    .select('id, user_id, project_id, note, submission_url, status, feedback, submitted_at, reviewed_at')
    .order('submitted_at', { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message || 'Unable to load submissions.');
  }
  return data || [];
}

export async function reviewAdminSubmission(submissionId, { status, feedback }) {
  const { data, error } = await supabase
    .from('project_submissions')
    .update({
      status,
      feedback: feedback?.trim() || null,
      reviewed_at: new Date().toISOString()
    })
    .eq('id', submissionId)
    .select('*')
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Unable to update review.');
  }
  return data;
}
