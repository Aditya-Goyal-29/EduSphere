import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Lightbulb,
  Sparkles,
  Trophy,
  X
} from 'lucide-react';

export default function ChallengeModal({
  challenge,
  challengeState,
  onSaveProgress,
  onComplete,
  onClose
}) {
  const saved = challengeState || {
    checkedSteps: [],
    note: '',
    link: '',
    status: 'open'
  };

  const [checkedSteps, setCheckedSteps] = useState(saved.checkedSteps || []);
  const [note, setNote] = useState(saved.note || '');
  const [link, setLink] = useState(saved.link || '');
  const [showHint, setShowHint] = useState(false);

  const isCompleted = saved.status === 'completed';

  const toggleStep = (idx) => {
    const next = checkedSteps.includes(idx)
      ? checkedSteps.filter(i => i !== idx)
      : [...checkedSteps, idx];
    setCheckedSteps(next);
    onSaveProgress(challenge.id, {
      checkedSteps: next,
      note,
      link,
      status: isCompleted ? 'completed' : 'in_progress'
    });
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
          {isCompleted && (
            <span className="pill-done">
              <CheckCircle2 size={13} /> Completed
            </span>
          )}
        </div>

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
            <label htmlFor="challenge-link">Project link (optional)</label>
            <input
              id="challenge-link"
              type="url"
              value={link}
              onChange={e => setLink(e.target.value)}
              placeholder="https://github.com/you/project or Google Doc link"
            />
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
                  status: isCompleted ? 'completed' : 'in_progress'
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
