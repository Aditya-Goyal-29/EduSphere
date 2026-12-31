import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  X,
  XCircle
} from 'lucide-react';
import { submitQuizAssessment } from '../services/assessmentService';

export default function AssessmentQuizModal({
  assessment,
  onCompleted,
  onClose
}) {
  const questions = assessment?.questions || [];
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [graded, setGraded] = useState(null);

  if (!assessment || questions.length === 0) return null;

  const current = questions[index];
  const answeredCount = Object.keys(answers).length;

  const chooseOption = (opt) => {
    setAnswers((prev) => ({ ...prev, [current.id]: opt }));
    setError('');
  };

  const handleSubmit = async () => {
    if (answeredCount < questions.length) {
      setError(`Please answer all ${questions.length} questions before submitting.`);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const result = await submitQuizAssessment(assessment, answers);
      setGraded(result);
      onCompleted?.(result, assessment);
    } catch (err) {
      setError(err?.message || 'Unable to grade assessment right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-wide" role="dialog" aria-modal="true" aria-label={assessment.title}>
        <button
          className="modal-close icon-button"
          onClick={onClose}
          aria-label="Close diagnostic quiz"
        >
          <X size={19} />
        </button>

        <div className="modal-kicker">
          <Sparkles size={14} />
          DIAGNOSTIC ASSESSMENT
        </div>
        <h2>{assessment.title}</h2>
        <p className="modal-subtitle">{assessment.description}</p>

        {!graded ? (
          <div className="quiz-runner">
            <div className="ws-progress-line" style={{ marginBottom: 18 }}>
              <div className="progress-track">
                <i
                  style={{
                    width: `${Math.round(((index + 1) / questions.length) * 100)}%`
                  }}
                />
              </div>
              <span>
                Question {index + 1} of {questions.length} ({answeredCount} answered)
              </span>
            </div>

            <div className="quiz-question-card">
              <div className="lesson-meta-bar">
                <span className="xp-chip">{current.topic || assessment.topic}</span>
                <span>{current.points || 1} pt</span>
              </div>
              <h3>{current.question_text}</h3>

              <div className="quiz-options">
                {(current.options || []).map((opt) => {
                  const selected = answers[current.id] === opt;
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={`quiz-option ${selected ? 'selected' : ''}`}
                      onClick={() => chooseOption(opt)}
                    >
                      <span>{opt}</span>
                      {selected && <Check size={15} />}
                    </button>
                  );
                })}
              </div>
            </div>

            {error && <div className="auth-error" style={{ marginTop: 12 }}>{error}</div>}

            <div className="lesson-footer">
              <div className="lesson-pager">
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={index === 0}
                  onClick={() => setIndex((i) => i - 1)}
                >
                  <ArrowLeft size={14} /> Previous
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={index === questions.length - 1}
                  onClick={() => setIndex((i) => i + 1)}
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>

              <button
                type="button"
                className="lesson-complete-btn"
                disabled={submitting}
                onClick={handleSubmit}
              >
                {submitting ? 'Grading on server...' : 'Submit & view score'}
                <ArrowRight size={15} />
              </button>
            </div>

            <p className="privacy-note">
              <ShieldCheck size={14} />
              Answer keys stay hidden on the database server and are graded securely via PostgreSQL RPC.
            </p>
          </div>
        ) : (
          <div className="quiz-results-pane">
            <div className="ws-celebrate">
              <Award size={19} />
              <span>
                Score: <strong>{graded.score}/{graded.total_points} ({graded.accuracy_pct}%)</strong> · Classified level: <strong>{graded.level}</strong>
                {graded.gradedOnServer ? ' · Graded & saved on Supabase server' : ''}
              </span>
            </div>

            {(graded.weak_topics?.length > 0 || graded.strong_topics?.length > 0) && (
              <div className="result-summary">
                {graded.strong_topics?.map((t) => (
                  <span key={`s-${t}`} className="topic-pill strong">
                    Strong: {t}
                  </span>
                ))}
                {graded.weak_topics?.map((t) => (
                  <span key={`w-${t}`} className="topic-pill weak">
                    Focus next: {t}
                  </span>
                ))}
              </div>
            )}

            <div className="graded-review-list">
              {(graded.results || []).map((r, i) => (
                <div
                  key={r.question_id || i}
                  className={`graded-review-item ${r.is_correct ? 'ok' : 'bad'}`}
                >
                  <div className="graded-review-head">
                    {r.is_correct ? (
                      <CheckCircle2 size={16} className="ok-icon" />
                    ) : (
                      <XCircle size={16} className="bad-icon" />
                    )}
                    <strong>
                      {i + 1}. {r.question_text}
                    </strong>
                  </div>
                  <div className="graded-review-meta">
                    <span>Your answer: <strong>{r.selected_answer || '—'}</strong></span>
                    {!r.is_correct && (
                      <span>Correct: <strong>{r.correct_answer}</strong></span>
                    )}
                  </div>
                  {r.explanation && <p>{r.explanation}</p>}
                </div>
              ))}
            </div>

            <div className="result-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  setGraded(null);
                  setAnswers({});
                  setIndex(0);
                }}
              >
                Retake quiz
              </button>
              <button type="button" className="modal-primary" onClick={onClose}>
                View my personalized path <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
