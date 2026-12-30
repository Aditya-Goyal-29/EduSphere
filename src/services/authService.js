import { supabase } from '../lib/supabaseClient';

/**
 * Translate common Supabase auth error messages into friendly guidance.
 */
export function formatAuthError(error) {
  const msg = (error?.message || '').toLowerCase();

  if (msg.includes('invalid login credentials')) {
    return 'Incorrect email or password. Please check your details and try again.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Your email is not verified yet. Please check your inbox or resend the verification email below.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in instead.';
  }
  if (msg.includes('password should be at least')) {
    return 'Password must contain at least 6 characters.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Too many attempts. Please wait a minute before trying again.';
  }
  if (msg.includes('invalid path') || msg.includes('failed to fetch')) {
    return 'Could not reach Supabase. Please verify VITE_SUPABASE_URL in .env.local (ending with .supabase.co) and restart npm run dev.';
  }
  if (msg.includes('same_password') || msg.includes('should be different from the old')) {
    return 'Your new password must be different from your current password.';
  }
  return error?.message || 'Something went wrong. Please try again.';
}

export async function signUpWithEmail({ fullName, email, password, educationLevel }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo: window.location.origin,
      data: {
        full_name: fullName.trim(),
        education_level: educationLevel || null
      }
    }
  });
  if (error) throw new Error(formatAuthError(error));
  return data;
}

export async function signInWithEmail({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });
  if (error) throw new Error(formatAuthError(error));
  return data;
}

export async function signOutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(formatAuthError(error));
}

export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: window.location.origin
  });
  if (error) throw new Error(formatAuthError(error));
}

export async function updateUserPassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword
  });
  if (error) throw new Error(formatAuthError(error));
  return data;
}

export async function resendVerificationEmail(email) {
  const { error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: {
      emailRedirectTo: window.location.origin
    }
  });
  if (error) throw new Error(formatAuthError(error));
}
