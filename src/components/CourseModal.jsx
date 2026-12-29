import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Sparkles,
  X
} from 'lucide-react';

export default function CourseModal({
  course,
  completedLessons,
  onToggleLesson,
  onClose,
  onNotify
}) {
  const firstIncompleteIndex = course.lessons.findIndex(
    l => !completedLessons.includes(l.id)
  );
  const [lessonIndex, setLessonIndex] = useState(
    firstIncompleteIndex >= 0 ? firstIncompleteIndex : 0
  );
  const [selectedOption, setSelectedOption] = useState(null);
  const [quizChecked, setQuizChecked] = useState(false);

  const lesson = course.lessons[lessonIndex];
  const isDone = completedLessons.includes(lesson.id);
  const doneCount = course.lessons.filter(l =>
    completedLessons.includes(l.id)
  ).length;
  const pct = Math.round((doneCount / course.lessons.length) * 100);
  const allDone = doneCount === course.lessons.length;

  const selectLesson = (idx) => {
    setLessonIndex(idx);
    setSelectedOption(null);
    setQuizChecked(false);
  };

  const handleCheckQuiz = () => {
    if (selectedOption === null) return;
    setQuizChecked(true);
    if (selectedOption === lesson.quiz.answer && !isDone) {
      onToggleLesson(course, lesson.id, true);
    }
  };

  const handleManualToggle = () => {
    onToggleLesson(course, lesson.id, !isDone);
    if (!isDone && lessonIndex < course.lessons.length - 1) {
      onNotify?.(`Lesson completed! +${course.xpPerLesson} XP earned.`);
    }
  };

  const Icon = course.icon;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-wide" role="dialog" aria-modal="true" aria-label={course.title}>
        <button
          className="modal-close icon-button"
          onClick={onClose}
          aria-label="Close course workspace"
        >
          <X size={19} />
        </button>

        <div className="course-ws-header">
          <div className={`ws-badge ${course.color}`}>
            <Icon size={20} />
          </div>
          <div className="course-ws-title">
            <div className="modal-kicker">
              <Sparkles size={13} />
              {course.category.toUpperCase()} · {course.level.toUpperCase()}
            </div>
            <h2>{course.title}</h2>
            <div className="ws-progress-line">
              <div className="progress-track">
                <i style={{ width: `${pct}%` }} />
              </div>
              <span>
                {doneCount}/{course.lessons.length} lessons ({pct}%)
              </span>
            </div>
          </div>
        </div>

        <div className="course-ws-layout">
          <aside className="lesson-list" aria-label="Course lessons">
            {course.lessons.map((item, idx) => {
              const completed = completedLessons.includes(item.id);
              return (
                <button
                  key={item.id}
                  className={`lesson-nav-btn ${idx === lessonIndex ? 'active' : ''} ${completed ? 'done' : ''}`}
                  onClick={() => selectLesson(idx)}
                >
                  <span className="lesson-status-icon">
                    {completed ? <CheckCircle2 size={16} /> : <Circle size={16} />}
                  </span>
                  <span className="lesson-nav-text">
                    <strong>
                      {idx + 1}. {item.title}
                    </strong>
                    <small>{item.duration}</small>
                  </span>
                </button>
              );
            })}
          </aside>

          <section className="lesson-pane">
            {allDone && (
              <div className="ws-celebrate">
                <Award size={18} />
                <span>
                  Path completed! You demonstrated all skills in <strong>{course.title}</strong>.
                </span>
              </div>
            )}

            <div className="lesson-meta-bar">
              <span>
                <BookOpen size={13} /> Lesson {lessonIndex + 1} of {course.lessons.length}
              </span>
              <span>
                <Clock3 size={13} /> {lesson.duration}
              </span>
              <span className="xp-chip">+{course.xpPerLesson} XP</span>
            </div>

            <h3>{lesson.title}</h3>
            <p className="lesson-summary">{lesson.summary}</p>

            <div className="takeaways-box">
              <h4>Key takeaways</h4>
              <ul>
                {lesson.takeaways.map((point, idx) => (
                  <li key={idx}>
                    <Check size={14} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="quiz-box">
              <div className="quiz-kicker">Quick check</div>
              <p className="quiz-question">{lesson.quiz.question}</p>
              <div className="quiz-options">
                {lesson.quiz.options.map((opt, idx) => {
                  let cls = 'quiz-option';
                  if (selectedOption === idx) cls += ' selected';
                  if (quizChecked) {
                    if (idx === lesson.quiz.answer) cls += ' correct';
                    else if (idx === selectedOption) cls += ' wrong';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={cls}
                      onClick={() => {
                        setSelectedOption(idx);
                        setQuizChecked(false);
                      }}
                    >
                      <span>{opt}</span>
                      {quizChecked && idx === lesson.quiz.answer && <Check size={15} />}
                    </button>
                  );
                })}
              </div>

              <div className="quiz-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={selectedOption === null}
                  onClick={handleCheckQuiz}
                >
                  Check answer
                </button>
                {quizChecked && (
                  <span
                    className={
                      selectedOption === lesson.quiz.answer
                        ? 'quiz-feedback ok'
                        : 'quiz-feedback retry'
                    }
                  >
                    {selectedOption === lesson.quiz.answer
                      ? isDone
                        ? 'Spot on! Lesson marked complete.'
                        : 'Correct!'
                      : 'Not quite — try another option.'}
                  </span>
                )}
              </div>
            </div>

            <div className="lesson-footer">
              <div className="lesson-pager">
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={lessonIndex === 0}
                  onClick={() => selectLesson(lessonIndex - 1)}
                >
                  <ArrowLeft size={14} /> Previous
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  disabled={lessonIndex === course.lessons.length - 1}
                  onClick={() => selectLesson(lessonIndex + 1)}
                >
                  Next <ArrowRight size={14} />
                </button>
              </div>

              <button
                type="button"
                className={`lesson-complete-btn ${isDone ? 'completed' : ''}`}
                onClick={handleManualToggle}
              >
                {isDone ? (
                  <>
                    <CheckCircle2 size={15} /> Completed
                  </>
                ) : (
                  <>
                    <Check size={15} /> Mark lesson complete
                  </>
                )}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
