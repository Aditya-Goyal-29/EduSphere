import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Lightbulb,
  Paperclip,
  Sparkles,
  Trophy,
  X
} from 'lucide-react';
import {
  getSignedProjectFileUrl,
  uploadProjectSubmissionFile
} from '../services/storageService';

export default function ChallengeModal({
  challenge,
  challengeState,
  userId,
  onSaveProgress,
  onComplete,
  onClose,
  onNotify
}) {
  const saved = challengeState || {
    checkedSteps: [],
    note: '',
    link: '',
    status: 'open',
    feedback: ''
  };

  const [checkedSteps, setCheckedSteps] = useState(saved.checkedSteps || []);
  const [note, setNote] = useState(saved.note || '');
  const [link, setLink] = useState(saved.link || '');
  const [showHint, setShowHint] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const isCompleted =
    saved.status === 'completed' ||
    saved.status === 'approved' ||
    saved.status === 'submitted';

  const isStoragePath = link && !/^https?:\/\//i.test(link);

  const toggleStep = (idx) => {
    const next = checkedSteps.includes(idx)
      ? checkedSteps.filter(i => i !== idx)
      : [...checkedSteps, idx];
    setCheckedSteps(next);
    onSaveProgress(challenge.id, {
      checkedSteps: next,
      note,
      link,
      status: isCompleted ? saved.status : 'in_progress'
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    setUploading(true);
    setUploadError('');
    try {
      const { path } = await uploadProjectSubmissionFile(userId, challenge.id, file);
      setLink(path);
      onSaveProgress(challenge.id, {
        checkedSteps,
        note,
        link: path,
        status: isCompleted ? saved.status : 'in_progress'
      });
      onNotify?.(`Uploaded "${file.name}" privately to project-submissions.`);
    } catch (err) {
      setUploadError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const openAttachedFile = async () => {
    const signed = await getSignedProjectFileUrl(link);
    if (signed) {
      window.open(signed, '_blank', 'noopener,noreferrer');
    } else {
      onNotify?.('Unable to open file link.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onComplete(challenge, {
      checkedSteps:
        checkedSteps.length > 0
          ? checkedSteps
          : challenge.steps.map((_, i) => i),
      note: note.trim(),
      link: link.trim()
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-challenge" role="dialog" aria-modal="true" aria-label={challenge.title}>
        <button
          className="modal-close icon-button"
          onClick={onClose}
          aria-label="Close challenge workspace"
        >
          <X size={19} />
        </button>

        <div className="modal-kicker">
          <Sparkles size={14} />
          REAL-WORLD CHALLENGE
        </div>
        <h2>{challenge.title}</h2>
        <p className="modal-subtitle">{challenge.brief}</p>

        <div className="challenge-pills">
          <span>{challenge.difficulty}</span>
          <span>
            <Clock3 size={13} /> {challenge.time}
          </span>
          <span className="pill-xp">
            <Trophy size={13} /> {challenge.reward}
          </span>
          {saved.status && saved.status !== 'open' && (
            <span className="pill-done">
              <CheckCircle2 size={13} /> {saved.status.replace('_', ' ')}
            </span>
          )}
        </div>

        {saved.feedback && (
          <div className="ws-celebrate" style={{ marginBottom: 14 }}>
            <span>
              <strong>Mentor feedback:</strong> {saved.feedback}
            </span>
          </div>
        )}

        <div className="checklist-box">
          <div className="checklist-header">
            <strong>Action checklist</strong>
            <span>
              {checkedSteps.length}/{challenge.steps.length} done
            </span>
          </div>
          {challenge.steps.map((step, idx) => {
            const done = checkedSteps.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                className={`checklist-item ${done ? 'done' : ''}`}
                onClick={() => toggleStep(idx)}
              >
                <span className="check-square">{done && <Check size={12} />}</span>
                <span>{step}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="hint-toggle"
          onClick={() => setShowHint(!showHint)}
        >
          <Lightbulb size={15} />
          {showHint ? 'Hide starter hint' : 'Need a starter hint?'}
        </button>
        {showHint && <div className="hint-box">{challenge.hint}</div>}

        <form onSubmit={handleSubmit} className="challenge-form">
          <div className="form-group">
            <label htmlFor="challenge-note">Your approach or solution summary</label>
            <textarea
              id="challenge-note"
              rows={3}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Write what you built, what you discovered, or paste a short snippet..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="challenge-link">Project link or private file attachment</label>
            <input
              id="challenge-link"
              type="text"
              value={link}
              onChange={e => setLink(e.target.value)}
              placeholder="https://github.com/you/project or upload a file below"
            />
            <div className="upload-inline-row">
              <label className="secondary-btn upload-btn">
                <Paperclip size={14} />
                <span>{uploading ? 'Uploading...' : 'Attach file (PDF/ZIP/Image, max 10MB)'}</span>
                <input
                  type="file"
                  accept=".pdf,.zip,.txt,.md,.png,.jpg,.jpeg"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  hidden
                />
              </label>
              {link && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={openAttachedFile}
                >
                  <ExternalLink size={13} />
                  {isStoragePath ? 'View private file' : 'Open link'}
                </button>
              )}
            </div>
            {uploadError && <div className="auth-error" style={{ marginTop: 8 }}>{uploadError}</div>}
          </div>

          <div className="challenge-form-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => {
                onSaveProgress(challenge.id, {
                  checkedSteps,
                  note: note.trim(),
                  link: link.trim(),
                  status: isCompleted ? saved.status : 'in_progress'
                });
                onClose();
              }}
            >
              Save draft
            </button>
            <button type="submit" className="modal-primary">
              {isCompleted ? 'Update submission' : `Complete & earn ${challenge.reward}`}
              <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
