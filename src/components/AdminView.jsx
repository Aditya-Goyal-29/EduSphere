import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Plus,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import {
  fetchAdminSubmissions,
  reviewAdminSubmission
} from '../services/adminService';
import { upsertCourseAsAdmin } from '../services/ecosystemService';
import { getSignedProjectFileUrl } from '../services/storageService';

const STATUS_OPTIONS = ['submitted', 'under_review', 'approved', 'revision_required'];

export default function AdminView({ courses = [], challenges = [], onCoursesChanged, onNotify }) {
  const [tab, setTab] = useState('submissions'); // 'submissions' | 'courses'
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [draftFeedback, setDraftFeedback] = useState({});
  const [draftStatus, setDraftStatus] = useState({});
  const [savingId, setSavingId] = useState(null);

  // Course CMS state (M13)
  const [courseForm, setCourseForm] = useState({
    id: Math.max(0, ...courses.map((c) => c.id), 4) + 1,
    title: '',
    description: '',
    category: 'Technology',
    difficulty: 'Beginner',
    duration: '4 weeks',
    tag: 'New path',
    color: 'blue',
    xp_per_lesson: 25,
    is_published: true
  });
  const [savingCourse, setSavingCourse] = useState(false);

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

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    if (!courseForm.title.trim() || !courseForm.description.trim()) return;
    setSavingCourse(true);
    try {
      await upsertCourseAsAdmin(courseForm);
      onNotify?.(`Course "${courseForm.title}" saved to Supabase.`);
      setCourseForm((prev) => ({
        ...prev,
        id: Number(prev.id) + 1,
        title: '',
        description: ''
      }));
      onCoursesChanged?.();
    } catch (err) {
      onNotify?.(err.message);
    } finally {
      setSavingCourse(false);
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
          <h1>Admin dashboard</h1>
          <p className="welcome-copy">
            Protected by PostgreSQL <code>public.user_roles</code> and <code>public.is_admin()</code> RLS policies.
          </p>
        </div>

        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill ${tab === 'submissions' ? 'active' : ''}`}
            onClick={() => setTab('submissions')}
          >
            <CheckCircle2 size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            Submissions ({submissions.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === 'courses' ? 'active' : ''}`}
            onClick={() => setTab('courses')}
          >
            <BookOpen size={13} style={{ verticalAlign: -2, marginRight: 5 }} />
            Manage Courses ({courses.length})
          </button>
          {tab === 'submissions' && (
            <button className="secondary-btn" onClick={load} disabled={loading}>
              <RefreshCw size={14} /> Refresh
            </button>
          )}
        </div>
      </div>

      {tab === 'submissions' ? (
        <>
          <div className="metric-grid compact-metrics">
            <div className="metric-card">
              <div className="metric-label">Total submissions</div>
              <strong>{submissions.length}</strong>
            </div>
            <div className="metric-card">
              <div className="metric-label">Pending review</div>
              <strong>{submissions.filter((s) => s.status === 'submitted' || s.status === 'under_review').length}</strong>
            </div>
            <div className="metric-card">
              <div className="metric-label">Approved</div>
              <strong>{submissions.filter((s) => s.status === 'approved').length}</strong>
            </div>
            <div className="metric-card">
              <div className="metric-label">Published courses</div>
              <strong>{courses.length}</strong>
            </div>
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
        </>
      ) : (
        <div className="two-col-panels">
          <form className="panel-card" onSubmit={handleSaveCourse}>
            <h3>Create / update course</h3>
            <div className="form-group">
              <label htmlFor="admin-course-id">Course ID</label>
              <input
                id="admin-course-id"
                type="number"
                min="1"
                value={courseForm.id}
                onChange={(e) => setCourseForm((p) => ({ ...p, id: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-course-title">Title</label>
              <input
                id="admin-course-title"
                value={courseForm.title}
                onChange={(e) => setCourseForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g., SQL & Database Fundamentals"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="admin-course-desc">Description</label>
              <textarea
                id="admin-course-desc"
                rows={3}
                value={courseForm.description}
                onChange={(e) => setCourseForm((p) => ({ ...p, description: e.target.value }))}
                placeholder="What practical skill will learners build?"
                required
              />
            </div>
            <div className="choice-grid-2" style={{ marginBottom: 14 }}>
              <select
                className="settings-select"
                value={courseForm.category}
                onChange={(e) => setCourseForm((p) => ({ ...p, category: e.target.value }))}
              >
                <option value="Technology">Technology</option>
                <option value="Career skills">Career skills</option>
                <option value="Data Science">Data Science</option>
                <option value="Cybersecurity">Cybersecurity</option>
              </select>
              <select
                className="settings-select"
                value={courseForm.difficulty}
                onChange={(e) => setCourseForm((p) => ({ ...p, difficulty: e.target.value }))}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="All levels">All levels</option>
              </select>
            </div>
            <label className="toggle-row" style={{ marginBottom: 14 }}>
              <div>
                <strong>Published</strong>
                <span>Visible to students on Web & Mobile</span>
              </div>
              <input
                type="checkbox"
                checked={courseForm.is_published !== false}
                onChange={(e) => setCourseForm((p) => ({ ...p, is_published: e.target.checked }))}
              />
            </label>
            <button type="submit" className="modal-primary" disabled={savingCourse}>
              <Plus size={15} />
              {savingCourse ? 'Saving course...' : 'Save published course'}
            </button>
          </form>

          <section className="panel-card">
            <h3>Published catalog</h3>
            <div className="evidence-list">
              {courses.map((c) => (
                <div className="evidence-item" key={c.id}>
                  <div>
                    <strong>#{c.id} · {c.title}</strong>
                    <p>{c.category} · {c.level} · {c.lessons?.length || 0} lessons</p>
                  </div>
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() =>
                      setCourseForm({
                        id: c.id,
                        title: c.title,
                        description: c.desc,
                        category: c.category,
                        difficulty: c.level,
                        duration: c.duration || '4 weeks',
                        tag: c.tag || 'Path',
                        color: c.color || 'blue',
                        xp_per_lesson: c.xpPerLesson || 25,
                        is_published: true
                      })
                    }
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
