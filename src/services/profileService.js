import { supabase } from '../lib/supabaseClient';

/**
 * Fetch the authenticated student's profile row from public.profiles.
 * Uses explicit column fallbacks so it works both before and after running
 * migration 002_milestone2_profiles.sql.
 */
export async function fetchStudentProfile(userId) {
  if (!userId) return { profile: null, synced: false, needsMigration: false };

  const fullSelect =
    'id, full_name, email, education_level, preferred_language, avatar_url, created_at';

  const { data, error } = await supabase
    .from('profiles')
    .select(fullSelect)
    .eq('id', userId)
    .maybeSingle();

  if (!error) {
    return { profile: data, synced: true, needsMigration: false };
  }

  // Fallback for the initial Milestone 2 table (id, full_name, created_at)
  const isMissingColumn =
    error.code === '42703' ||
    /column .* does not exist/i.test(error.message || '');

  if (isMissingColumn) {
    const basic = await supabase
      .from('profiles')
      .select('id, full_name, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (!basic.error) {
      return {
        profile: basic.data,
        synced: true,
        needsMigration: true
      };
    }
  }

  console.warn('Unable to load public.profiles row:', error.message);
  return { profile: null, synced: false, needsMigration: isMissingColumn };
}

/**
 * Update student profile in both Supabase Auth user_metadata and public.profiles.
 * Never allows callers to pass a different user ID—always updates the current user.
 */
export async function updateStudentProfile(userId, updates) {
  const cleanFullName = updates.full_name?.trim();
  const metadataUpdates = {};
  if (cleanFullName) metadataUpdates.full_name = cleanFullName;
  if (updates.education_level !== undefined) {
    metadataUpdates.education_level = updates.education_level || null;
  }
  if (updates.preferred_language) {
    metadataUpdates.preferred_language = updates.preferred_language;
  }
  if (updates.avatar_url !== undefined) {
    metadataUpdates.avatar_url = updates.avatar_url;
  }

  // 1. Update Auth metadata
  let metadataSynced = false;
  if (Object.keys(metadataUpdates).length > 0) {
    const { error: metaError } = await supabase.auth.updateUser({
      data: metadataUpdates
    });
    if (!metaError) metadataSynced = true;
  }

  if (!userId) {
    return { profile: null, synced: metadataSynced, needsMigration: false };
  }

  // 2. Attempt full update on public.profiles
  const { data, error } = await supabase
    .from('profiles')
    .update({
      ...(cleanFullName ? { full_name: cleanFullName } : {}),
      ...(updates.education_level !== undefined
        ? { education_level: updates.education_level || null }
        : {}),
      ...(updates.preferred_language
        ? { preferred_language: updates.preferred_language }
        : {}),
      ...(updates.avatar_url !== undefined
        ? { avatar_url: updates.avatar_url }
        : {})
    })
    .eq('id', userId)
    .select('*')
    .maybeSingle();

  if (!error) {
    return { profile: data, synced: true, needsMigration: false };
  }

  // 3. Fallback when table only has full_name
  const isMissingColumn =
    error.code === '42703' ||
    /column .* does not exist/i.test(error.message || '');

  if (isMissingColumn && cleanFullName) {
    const basic = await supabase
      .from('profiles')
      .update({ full_name: cleanFullName })
      .eq('id', userId)
      .select('id, full_name, created_at')
      .maybeSingle();

    if (!basic.error) {
      return {
        profile: {
          ...basic.data,
          ...(updates.education_level !== undefined
            ? { education_level: updates.education_level }
            : {}),
          ...(updates.preferred_language
            ? { preferred_language: updates.preferred_language }
            : {})
        },
        synced: true,
        needsMigration: true
      };
    }
  }

  console.warn('Unable to update public.profiles:', error.message);
  return { profile: null, synced: metadataSynced, needsMigration: isMissingColumn };
}
