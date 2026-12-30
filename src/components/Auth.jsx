import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  GraduationCap,
  MailCheck,
  ShieldCheck
} from 'lucide-react';
import {
  requestPasswordReset,
  resendVerificationEmail,
  signInWithEmail,
  signUpWithEmail,
  updateUserPassword
} from '../services/authService';

const EDUCATION_LEVELS = [
  'School student',
  'College / Undergraduate',
  'Postgraduate',
  'Self-learner / Beginner',
  'Working professional'
];

export default function Auth({ initialMode = 'login', onRecoveryComplete }) {
  const [mode, setMode] = useState(initialMode);
  const [fullName, setFullName] = useState('');
  const [educationLevel, setEducationLevel] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setMessage('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setShowConfirm(false);
  };

  const handleResend = async () => {
    const targetEmail = (pendingVerifyEmail || email).trim();
    if (!targetEmail) {
      setError('Enter your email address first to resend verification.');
      return;
    }
    setResending(true);
    setError('');
    try {
      await resendVerificationEmail(targetEmail);
      setMessage(`Verification email sent to ${targetEmail}. Please check your inbox and spam folder.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    const trimmedEmail = email.trim();

    if (mode !== 'reset' && !trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (mode === 'signup') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (password.length < 6) {
        setError('Password must contain at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter them.');
        return;
      }
    }

    if (mode === 'login' && password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    if (mode === 'reset') {
      if (password.length < 6) {
        setError('New password must contain at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('New passwords do not match.');
        return;
      }
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        const data = await signUpWithEmail({
          fullName,
          email: trimmedEmail,
          password,
          educationLevel
        });

        if (data?.session) {
          setMessage('Account created successfully! Welcome to EduSphere.');
        } else {
          setPendingVerifyEmail(trimmedEmail);
          setMessage(
            'Account created! Please check your email and click the verification link before signing in.'
          );
          setMode('login');
          setPassword('');
          setConfirmPassword('');
        }
      } else if (mode === 'login') {
        await signInWithEmail({ email: trimmedEmail, password });
        setPendingVerifyEmail('');
      } else if (mode === 'forgot') {
        await requestPasswordReset(trimmedEmail);
        setMessage(
          `Password reset link sent to ${trimmedEmail}. Open the link in your email to choose a new password.`
        );
      } else if (mode === 'reset') {
        await updateUserPassword(password);
        setMessage('Password updated successfully! Opening your dashboard...');
        setPassword('');
        setConfirmPassword('');
        onRecoveryComplete?.();
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      if (mode === 'login' && /not verified|not confirmed/i.test(err.message || '')) {
        setPendingVerifyEmail(trimmedEmail);
      }
    } finally {
      setLoading(false);
    }
  };

  const headings = {
    login: {
      title: 'Welcome back.',
      subtitle: 'Sign in to continue your learning journey.'
    },
    signup: {
      title: 'Create your account.',
      subtitle: 'Join EduSphere and start building skills that matter.'
    },
    forgot: {
      title: 'Reset your password.',
      subtitle: 'Enter your account email and we will send you a secure reset link.'
    },
    reset: {
      title: 'Set a new password.',
      subtitle: 'Choose a strong password for your EduSphere account.'
    }
  };

  const submitLabel = {
    login: 'Sign in to EduSphere',
    signup: 'Create my account',
    forgot: 'Send reset link',
    reset: 'Save new password'
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <GraduationCap size={26} />
          </div>
          <div>
            <strong>EduSphere</strong>
            <span>LEARN · APPLY · GROW</span>
          </div>
        </div>

        <div className="auth-heading">
          <div className="auth-eyebrow">
            <span /> YOUR LEARNING JOURNEY STARTS HERE
          </div>
          <h1>{headings[mode].title}</h1>
          <p>{headings[mode].subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'signup' && (
            <>
              <div className="auth-field">
                <label htmlFor="auth-fullname">Full name</label>
                <input
                  id="auth-fullname"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="auth-field">
                <label htmlFor="auth-education">
                  Education level <span className="auth-optional">(optional)</span>
                </label>
                <select
                  id="auth-education"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                >
                  <option value="">Select your current stage</option>
                  {EDUCATION_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {mode !== 'reset' && (
            <div className="auth-field">
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          )}

          {mode !== 'forgot' && (
            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="auth-password">
                  {mode === 'reset' ? 'New password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    className="auth-inline-link"
                    onClick={() => switchMode('forgot')}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="auth-password">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          {(mode === 'signup' || mode === 'reset') && (
            <div className="auth-field">
              <label htmlFor="auth-confirm-password">Confirm password</label>
              <div className="auth-password">
                <input
                  id="auth-confirm-password"
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={6}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}
          {message && (
            <div className="auth-success" role="status">
              {message}
            </div>
          )}

          {pendingVerifyEmail && mode === 'login' && (
            <button
              type="button"
              className="auth-resend-btn"
              onClick={handleResend}
              disabled={resending}
            >
              <MailCheck size={15} />
              {resending ? 'Sending verification email...' : 'Resend verification email'}
            </button>
          )}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : submitLabel[mode]}
            {!loading && <ArrowRight size={17} />}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' && (
            <>
              Don't have an account?
              <button type="button" onClick={() => switchMode('signup')}>
                Create account
              </button>
            </>
          )}
          {mode === 'signup' && (
            <>
              Already have an account?
              <button type="button" onClick={() => switchMode('login')}>
                Sign in
              </button>
            </>
          )}
          {(mode === 'forgot' || mode === 'reset') && (
            <button
              type="button"
              className="auth-back-btn"
              onClick={() => {
                onRecoveryComplete?.();
                switchMode('login');
              }}
            >
              <ArrowLeft size={14} /> Back to sign in
            </button>
          )}
        </div>

        <div className="auth-security">
          <ShieldCheck size={16} />
          Your account is protected with Supabase authentication.
        </div>
      </section>
    </main>
  );
}
