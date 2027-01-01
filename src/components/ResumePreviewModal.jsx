import React from 'react';
import { Award, ExternalLink, Printer, X } from 'lucide-react';

export default function ResumePreviewModal({
  displayName,
  email,
  educationLevel,
  resume,
  courses,
  challenges,
  completedLessons,
  challengeProgress,
  xp,
  onClose
}) {
  const completedProjects = challenges.filter((c) => {
    const st = challengeProgress[c.id]?.status;
    return st === 'completed' || st === 'approved' || st === 'submitted';
  });

  const earnedSkills = Array.from(
    new Set(
      courses
        .filter((c) => c.lessons.some((l) => completedLessons.includes(l.id)))
        .flatMap((c) => c.skills || [])
    )
  );

  const completedCourses = courses.filter((c) =>
    c.lessons.length > 0 && c.lessons.every((l) => completedLessons.includes(l.id))
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="modal-backdrop resume-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-wide resume-modal" role="dialog" aria-modal="true" aria-label="Resume Preview">
        <div className="resume-toolbar no-print">
          <strong>Resume Preview</strong>
          <div className="resume-toolbar-actions">
            <button type="button" className="assessment-cta" onClick={handlePrint}>
              <Printer size={15} /> Print / Save PDF
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={onClose}
              aria-label="Close resume preview"
            >
              <X size={16} /> Close
            </button>
          </div>
        </div>

        <article className="resume-sheet">
          <header className="resume-header">
            <div>
              <h1>{displayName}</h1>
              {resume?.headline && <p className="resume-headline">{resume.headline}</p>}
              <div className="resume-contact">
                {email && <span>{email}</span>}
                {educationLevel && <span>· {educationLevel}</span>}
                {resume?.target_role && <span>· Target: {resume.target_role}</span>}
              </div>
            </div>
            <div className="resume-xp-box">
              <Award size={16} />
              <strong>{xp} XP</strong>
              <small>Verified EduSphere</small>
            </div>
          </header>

          {(resume?.github_url || resume?.linkedin_url) && (
            <div className="resume-links">
              {resume.github_url && (
                <a href={resume.github_url} target="_blank" rel="noreferrer">
                  <ExternalLink size={12} /> GitHub
                </a>
              )}
              {resume.linkedin_url && (
                <a href={resume.linkedin_url} target="_blank" rel="noreferrer">
                  <ExternalLink size={12} /> LinkedIn
                </a>
              )}
            </div>
          )}

          {resume?.bio && (
            <section className="resume-section">
              <h2>Summary</h2>
              <p>{resume.bio}</p>
            </section>
          )}

          {earnedSkills.length > 0 && (
            <section className="resume-section">
              <h2>Skills Practiced</h2>
              <div className="resume-skill-list">
                {earnedSkills.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            </section>
          )}

          <section className="resume-section">
            <h2>Practical Projects</h2>
            {completedProjects.length === 0 ? (
              <p className="resume-empty">No completed projects recorded yet.</p>
            ) : (
              completedProjects.map((p) => {
                const sub = challengeProgress[p.id];
                return (
                  <div className="resume-item" key={p.id}>
                    <strong>{p.title}</strong>
                    <span className="resume-item-meta">{p.skill} · {p.difficulty}</span>
                    {sub?.note && <p>{sub.note}</p>}
                  </div>
                );
              })
            )}
          </section>

          <section className="resume-section">
            <h2>Courses Completed</h2>
            {completedCourses.length === 0 ? (
              <p className="resume-empty">
                {completedLessons.length > 0
                  ? `${completedLessons.length} lesson(s) completed so far — finish a full path to list it here.`
                  : 'No completed courses recorded yet.'}
              </p>
            ) : (
              completedCourses.map((c) => (
                <div className="resume-item" key={c.id}>
                  <strong>{c.title}</strong>
                  <span className="resume-item-meta">{c.category} · {c.level} · {c.duration}</span>
                </div>
              ))
            )}
          </section>

          <footer className="resume-footer">
            Generated from verified learning records on EduSphere · Learn. Apply. Grow.
          </footer>
        </article>
      </div>
    </div>
  );
}
