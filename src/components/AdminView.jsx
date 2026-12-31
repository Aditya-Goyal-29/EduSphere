import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import {
  fetchAdminSubmissions,
  reviewAdminSubmission
} from '../services/adminService';
import { getSignedProjectFileUrl } from '../services/storageService';

const STATUS_OPTIONS = ['submitted', 'under_review', 'approved', 'revision_required'];

export default function AdminView({ challenges, onNotify }) {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draftFeedback, setDraftFeedback] = useState({});
  const [draftStatus, setDraftStatus] = useState({});
  const [savingId, setSavingId] = useState(null);

  const challengeTitle = (id) =>
    challenges.find((c) => c.id === id)?.title || id;

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const rows = await fetchAdminSubmissions();
      setSubmissions(rows);
      const fb = {};
      const st = {};
      for (const r of rows) {
        fb[r.id] = r.feedback || '';
        st[r.id] = r.status || 'submitted';
      }
      setDraftFeedback(fb);
      setDraftStatus(st);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveReview = async (sub) => {
    setSavingId(sub.id);
    try {
      const updated = await reviewAdminSubmission(sub.id, {
        status: draftStatus[sub.id] || sub.status,
        feedback: draftFeedback[sub.id] ?? ''
      });
      if (updated) {
        setSubmissions((prev) =>
          prev.map((row) => (row.id === sub.id ? updated : row))
        );
      }
      onNotify?.('Review saved via Admin RLS policy.');
    } catch (err) {
      onNotify?.(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const handleOpenArtifact = async (urlOrPath) => {
    const resolved = await getSignedProjectFileUrl(urlOrPath);
    if (resolved) {
      window.open(resolved, '_blank', 'noopener,noreferrer');
    } else {
      onNotify?.('Could not generate signed URL for this attachment.');
    }
  };

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            ROLE-BASED ACCESS CONTROL
          </div>
          <h1>Admin submission review</h1>
          <p className="welcome-copy">
            Protected by PostgreSQL <code>public.user_roles</code> and <code>public.is_admin()</code> RLS policies.
          </p>
        </div>
        <button className="secondary-btn" onClick={load} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {error && <div className="auth-error" style={{ marginBottom: 14 }}>{error}</div>}

      {loading ? (
        <div className="panel-card">Loading student submissions...</div>
      ) : submissions.length === 0 ? (
        <div className="empty-panel">
          <div className="panel-icon"><ShieldCheck size={24} /></div>
          <h2>No student submissions yet</h2>
          <p>Project submissions from learners will appear here for review and feedback.</p>
        </div>
      ) : (
        <div className="posts-column">
          {submissions.map((sub) => (
            <article className="panel-card" key={sub.id}>
              <div className="evidence-item" style={{ border: 0, padding: 0 }}>
                <div>
                  <strong>{challengeTitle(sub.project_id)}</strong>
                  <p>{sub.note || 'No written summary provided.'}</p>
                  {sub.submission_url && (
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => handleOpenArtifact(sub.submission_url)}
                    >
                      <ExternalLink size={13} /> Open submitted artifact
                    </button>
                  )}
                </div>
                <span className="pill-done">{sub.status}</span>
              </div>

              <div className="admin-review-form">
                <select
                  className="settings-select"
                  value={draftStatus[sub.id] || sub.status}
                  onChange={(e) =>
                    setDraftStatus((prev) => ({ ...prev, [sub.id]: e.target.value }))
                  }
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <input
                  value={draftFeedback[sub.id] ?? ''}
                  onChange={(e) =>
                    setDraftFeedback((prev) => ({ ...prev, [sub.id]: e.target.value }))
                  }
                  placeholder="Write constructive feedback for the student..."
                />
                <button
                  type="button"
                  className="assessment-cta"
                  disabled={savingId === sub.id}
                  onClick={() => handleSaveReview(sub)}
                >
                  <CheckCircle2 size={14} />
                  {savingId === sub.id ? 'Saving...' : 'Save review'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
