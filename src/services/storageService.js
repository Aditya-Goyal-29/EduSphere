import { supabase } from '../lib/supabaseClient';

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const MAX_SUBMISSION_BYTES = 10 * 1024 * 1024; // 10 MB

const AVATAR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const SUBMISSION_MIME_TYPES = [
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'text/plain',
  'text/markdown',
  'image/png',
  'image/jpeg'
];

function sanitizeFileName(name) {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}

/**
 * Upload an avatar image to the public `avatars` bucket under `{userId}/`.
 * Returns the public URL (with cache buster).
 */
export async function uploadAvatar(userId, file) {
  if (!userId) throw new Error('You must be signed in to upload an avatar.');
  if (!file) throw new Error('Please choose an image file.');
  if (!AVATAR_MIME_TYPES.includes(file.type)) {
    throw new Error('Only PNG, JPG, or WebP images are allowed for avatars.');
  }
  if (file.size > MAX_AVATAR_BYTES) {
    throw new Error('Avatar image must be 2 MB or smaller.');
  }

  const ext = (file.name.split('.').pop() || 'png').toLowerCase();
  const path = `${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from('avatars')
    .upload(path, file, { upsert: true, contentType: file.type });

  if (error) {
    throw new Error(error.message || 'Failed to upload avatar.');
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(path);
  return `${data.publicUrl}?t=${Date.now()}`;
}

/**
 * Upload a project submission artifact to the private `project-submissions` bucket
 * under `{userId}/{projectId}/`. Returns the storage path and a 1-hour signed URL.
 */
export async function uploadProjectSubmissionFile(userId, projectId, file) {
  if (!userId) throw new Error('You must be signed in to upload files.');
  if (!file) throw new Error('Please select a file to upload.');

  const allowedByExt = /\.(pdf|zip|txt|md|png|jpg|jpeg)$/i.test(file.name);
  if (!SUBMISSION_MIME_TYPES.includes(file.type) && !allowedByExt) {
    throw new Error('Allowed files: PDF, ZIP, TXT, MD, PNG, or JPG.');
  }
  if (file.size > MAX_SUBMISSION_BYTES) {
    throw new Error('Submission file must be 10 MB or smaller.');
  }

  const cleanName = sanitizeFileName(file.name);
  const path = `${userId}/${projectId}/${Date.now()}_${cleanName}`;

  const { error } = await supabase.storage
    .from('project-submissions')
    .upload(path, file, { upsert: false, contentType: file.type || 'application/octet-stream' });

  if (error) {
    throw new Error(error.message || 'Unable to upload project file.');
  }

  const signedUrl = await getSignedProjectFileUrl(path);
  return { path, signedUrl };
}

/**
 * Generate a temporary signed URL for a private file in `project-submissions`.
 */
export async function getSignedProjectFileUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;

  const { data, error } = await supabase.storage
    .from('project-submissions')
    .createSignedUrl(path, 3600);

  if (error) return null;
  return data?.signedUrl || null;
}
