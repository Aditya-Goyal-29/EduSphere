import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Download,
  ExternalLink,
  Flame,
  Globe2,
  Heart,
  LogOut,
  MessageSquare,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  UserCheck,
  Zap
} from 'lucide-react';
import { getLevelInfo } from '../data/content';
import { updateUserPassword } from '../services/authService';
import { getSignedProjectFileUrl } from '../services/storageService';

export function ExploreView({
  courses,
  query,
  enrolledIds,
  completedLessons,
  recommendedIds,
  onOpenCourse,
  onClearSearch,
  t
}) {
  const [filter, setFilter] = useState('All');
  const filters = ['All', 'Technology', 'Career skills', 'Enrolled', 'Recommended'];

  const list = courses.filter(c => {
    const matchesSearch = (c.title + c.desc + c.category + c.skills.join(' '))
      .toLowerCase()
      .includes(query.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'All') return true;
    if (filter === 'Enrolled') return enrolledIds.includes(c.id);
    if (filter === 'Recommended') return recommendedIds.includes(c.id);
    return c.category === filter;
  });

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            {t.pathsEyebrow}
          </div>
          <h1>Explore learning paths</h1>
          <p className="welcome-copy">
            Choose a path, complete bite-sized lessons with quick checks, and build real capability step by step.
          </p>
        </div>
        <div className="filter-pills">
          {filters.map(f => (
            <button
              key={f}
              className={`filter-pill ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="course-grid explore-grid">
        {list.map(course => {
          const doneCount = course.lessons.filter(l =>
            completedLessons.includes(l.id)
          ).length;
          const pct = Math.round((doneCount / course.lessons.length) * 100);
          const isEnrolled = enrolledIds.includes(course.id);
          const isRecommended = recommendedIds.includes(course.id);
          const Icon = course.icon;

          return (
            <article className="course-card" key={course.id}>
              <div className={`course-art ${course.color}`}>
                <div className="course-art-top">
                  <span>{course.category}</span>
                  <span className={`course-tag ${isRecommended ? 'rec-tag' : ''}`}>
                    {isRecommended ? t.recommended : course.tag}
                  </span>
                </div>
                <div className="course-symbol">
                  <Icon size={33} />
                </div>
                <div className="art-lines">
                  <i />
                  <i />
                  <i />
                </div>
              </div>

              <div className="course-body">
                <div className="course-level">
                  <span>{course.level}</span>
                  <span>
                    <BookOpen size={13} /> {course.lessons.length} lessons
                  </span>
                  <span>
                    <Clock3 size={13} /> {course.duration}
                  </span>
                </div>

                <h3>{course.title}</h3>
                <p>{course.desc}</p>

                <div className="skill-chips">
                  {course.skills.slice(0, 3).map(s => (
                    <span key={s}>{s}</span>
                  ))}
                </div>

                {(isEnrolled || doneCount > 0) && (
                  <div className="progress-wrap">
                    <div className="progress-label">
                      <span>{pct === 100 ? t.completed : 'Your progress'}</span>
                      <strong>{pct}%</strong>
                    </div>
                    <div className="progress-track">
                      <i style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}

                <button
                  className={`course-button ${pct === 100 ? 'joined' : ''}`}
                  onClick={() => onOpenCourse(course)}
                >
                  {pct === 100 ? (
                    <>
                      <CheckCircle2 size={15} /> {t.reviewPath}
                    </>
                  ) : isEnrolled || doneCount > 0 ? (
                    <>
                      {t.continueLearning} <ArrowRight size={15} />
                    </>
                  ) : (
                    <>
                      {t.startPath} <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}

        {list.length === 0 && (
          <div className="empty-state">
            <p>No paths match this filter yet.</p>
            <button
              className="secondary-btn"
              onClick={() => {
                setFilter('All');
                onClearSearch();
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function AssessmentView({
  assessment,
  courses,
  completedLessons,
  diagnosticAssessments = [],
  activeLearningPath = null,
  assessmentHistory = [],
  onOpenAssessmentModal,
  onStartQuiz,
  onTogglePathItem,
  onOpenCourse
}) {
  const recommended = (assessment?.recommendedCourseIds || [])
    .map(id => courses.find(c => c.id === id))
    .filter(Boolean);

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            SMART LEARNING ENGINE
          </div>
          <h1>Skill assessment & diagnostic</h1>
          <p className="welcome-copy">
            Combine your learning preferences with server-graded knowledge diagnostics to generate a personalized path.
          </p>
        </div>
        <button className="assessment-cta" onClick={onOpenAssessmentModal}>
          <Sparkles size={16} />
          {assessment ? 'Update goal check-in' : 'Start goal check-in'}
          <ArrowRight size={15} />
        </button>
      </div>

      {diagnosticAssessments.length > 0 && (
        <section className="section-block" style={{ marginBottom: 26 }}>
          <div className="section-heading">
            <div>
              <div className="eyebrow">SERVER-GRADED KNOWLEDGE CHECKS</div>
              <h2>Diagnostic assessments</h2>
              <p>Scored securely on the database server to uncover strong and weak topics.</p>
            </div>
          </div>
          <div className="course-grid two-col">
            {diagnosticAssessments.map(diag => (
              <div className="panel-card" key={diag.id}>
                <div className="career-card-top">
                  <strong>{diag.title}</strong>
                  <span className="career-pct">{diag.questions?.length || 0} questions</span>
                </div>
                <p className="panel-muted" style={{ marginBottom: 14 }}>{diag.description}</p>
                <div className="lesson-meta-bar" style={{ marginBottom: 14 }}>
                  <span><Target size={13} /> {diag.topic}</span>
                  <span><Clock3 size={13} /> ~{diag.duration_minutes || 5} min</span>
                </div>
                <button
                  type="button"
                  className="course-button"
                  onClick={() => onStartQuiz?.(diag)}
                >
                  Start diagnostic quiz <ArrowRight size={15} />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {activeLearningPath && (
        <section className="panel-card" style={{ marginBottom: 24 }}>
          <div className="career-head">
            <div>
              <div className="eyebrow" style={{ marginBottom: 6 }}>PERSONALIZED PATH</div>
              <h3 style={{ marginBottom: 4 }}>{activeLearningPath.title}</h3>
              <p className="panel-muted">{activeLearningPath.description}</p>
            </div>
          </div>
          <div className="checklist-box">
            {(activeLearningPath.items || []).map(item => (
              <button
                key={item.id}
                type="button"
                className={`checklist-item ${item.completed ? 'done' : ''}`}
                onClick={() => onTogglePathItem?.(item.id, !item.completed)}
              >
                <span className="check-square">{item.completed && <Check size={12} />}</span>
                <span>
                  <strong>{item.title}</strong>
                  {item.topic ? ` · ${item.topic}` : ''}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {!assessment ? (
        <div className="empty-panel">
          <div className="panel-icon">
            <Target size={26} />
          </div>
          <h2>Set your learning goal & pace</h2>
          <p>
            Answer 4 quick questions about your goal, comfort level, weekly time, and favorite topic. It takes under a minute.
          </p>
          <button className="assessment-cta" onClick={onOpenAssessmentModal}>
            Build my learning plan <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <>
          <div className="metric-grid compact-metrics">
            <div className="metric-card">
              <div className="metric-icon blue"><Target size={18} /></div>
              <div className="metric-label">Primary goal</div>
              <strong>{assessment.goal}</strong>
              <span>Updated from your check-in</span>
            </div>
            <div className="metric-card">
              <div className="metric-icon violet"><Sparkles size={18} /></div>
              <div className="metric-label">Starting level</div>
              <strong>{assessment.level}</strong>
              <span>Tailored lesson pace</span>
            </div>
            <div className="metric-card">
              <div className="metric-icon orange"><Clock3 size={18} /></div>
              <div className="metric-label">Weekly pace</div>
              <strong>{assessment.time}</strong>
              <span>Realistic study rhythm</span>
            </div>
            <div className="metric-card">
              <div className="metric-icon green"><Award size={18} /></div>
              <div className="metric-label">Top interest</div>
              <strong>{assessment.interest || 'General skills'}</strong>
              <span>Used to rank paths</span>
            </div>
          </div>

          <section className="section-block">
            <div className="section-heading">
              <div>
                <div className="eyebrow">MATCHED FOR YOU</div>
                <h2>Your recommended learning paths</h2>
                <p>Start with your top match and build momentum one lesson at a time.</p>
              </div>
            </div>
            <div className="course-grid two-col">
              {recommended.map((course, idx) => {
                const done = course.lessons.filter(l =>
                  completedLessons.includes(l.id)
                ).length;
                const pct = Math.round((done / course.lessons.length) * 100);
                const Icon = course.icon;
                return (
                  <article className="course-card" key={course.id}>
                    <div className={`course-art ${course.color}`}>
                      <div className="course-art-top">
                        <span>{idx === 0 ? 'Best match' : 'Runner up'}</span>
                        <span className="course-tag rec-tag">Recommended</span>
                      </div>
                      <div className="course-symbol"><Icon size={33} /></div>
                      <div className="art-lines"><i /><i /><i /></div>
                    </div>
                    <div className="course-body">
                      <h3>{course.title}</h3>
                      <p>{course.desc}</p>
                      <div className="progress-wrap">
                        <div className="progress-label">
                          <span>Progress</span>
                          <strong>{pct}%</strong>
                        </div>
                        <div className="progress-track"><i style={{ width: `${pct}%` }} /></div>
                      </div>
                      <button className="course-button" onClick={() => onOpenCourse(course)}>
                        {done > 0 ? 'Continue path' : 'Start recommended path'} <ArrowRight size={15} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </>
      )}

      {assessmentHistory.length > 0 && (
        <section className="panel-card">
          <h3>Recent diagnostic attempts</h3>
          <div className="evidence-list">
            {assessmentHistory.map(att => {
              const pct = att.total_points
                ? Math.round((att.score / att.total_points) * 100)
                : 0;
              return (
                <div className="evidence-item" key={att.id}>
                  <div>
                    <strong>{att.interest || att.goal}</strong>
                    <p>
                      Scored {att.score}/{att.total_points} ({pct}%) · Level: {att.level}
                    </p>
                  </div>
                  <span className="pill-done">{pct}%</span>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

export function ChallengesView({
  challenges,
  challengeProgress,
  query,
  onOpenChallenge
}) {
  const [filter, setFilter] = useState('All');

  const isDoneStatus = (status) => status === 'completed' || status === 'approved';
  const completedCount = challenges.filter(
    c => isDoneStatus(challengeProgress[c.id]?.status)
  ).length;
  const earnedXp = challenges.reduce(
    (sum, c) =>
      sum + (isDoneStatus(challengeProgress[c.id]?.status) ? c.xp : 0),
    0
  );

  const filtered = challenges.filter(c => {
    const matchText = (c.title + c.skill + c.brief)
      .toLowerCase()
      .includes(query.toLowerCase());
    if (!matchText) return false;
    const status = challengeProgress[c.id]?.status || 'open';
    if (filter === 'All') return true;
    if (filter === 'Open') return status === 'open';
    if (filter === 'In progress') return status === 'in_progress';
    if (filter === 'Completed') return status === 'completed';
    return true;
  });

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            KNOWLEDGE IN ACTION
          </div>
          <h1>Real-world challenges</h1>
          <p className="welcome-copy">
            Completed {completedCount} of {challenges.length} challenges · Earned {earnedXp} challenge XP.
          </p>
        </div>
        <div className="filter-pills">
          {['All', 'Open', 'In progress', 'Completed'].map(f => (
            <button
              key={f}
              className={`filter-pill ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="challenge-grid">
        {filtered.map((c, i) => {
          const st = challengeProgress[c.id]?.status || 'open';
          const checkedCount = challengeProgress[c.id]?.checkedSteps?.length || 0;
          return (
            <button
              className="challenge-card"
              key={c.id}
              onClick={() => onOpenChallenge(c)}
            >
              <div className={`challenge-art ${c.color}`}>
                <span>{c.icon}</span>
                <small>FIELD TASK 0{i + 1}</small>
                {st !== 'open' && (
                  <span className={`status-pill ${st}`}>
                    {st === 'completed' ? 'Completed' : `${checkedCount}/${c.steps.length} steps`}
                  </span>
                )}
              </div>
              <div className="challenge-info">
                <div className="challenge-meta">
                  <span>{c.difficulty}</span>
                  <span><Clock3 size={13} /> {c.time}</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.skill}</p>
                <div className="challenge-bottom">
                  <span><Trophy size={14} /> {c.reward}</span>
                  <span className="round-arrow"><ArrowUpRight size={16} /></span>
                </div>
              </div>
            </button>
          );
        })}

        {filtered.length === 0 && (
          <div className="empty-state">
            No challenges match this filter.
          </div>
        )}
      </div>
    </div>
  );
}

export function ProgressView({
  courses,
  challenges,
  enrolledIds,
  completedLessons,
  bookmarkedLessons = [],
  challengeProgress,
  leaderboard = [],
  resume = null,
  onSaveResume,
  onOpenResumePreview,
  xp,
  xpFromServer = false,
  streak,
  skillsCount,
  onOpenCourse,
  onOpenChallenge,
  onExportProgress,
  onNotify
}) {
  const [resumeDraft, setResumeDraft] = useState({
    headline: resume?.headline || '',
    target_role: resume?.target_role || '',
    github_url: resume?.github_url || '',
    linkedin_url: resume?.linkedin_url || '',
    bio: resume?.bio || '',
    portfolio_public: Boolean(resume?.portfolio_public)
  });
  const [savingResume, setSavingResume] = useState(false);

  React.useEffect(() => {
    if (resume) {
      setResumeDraft({
        headline: resume.headline || '',
        target_role: resume.target_role || '',
        github_url: resume.github_url || '',
        linkedin_url: resume.linkedin_url || '',
        bio: resume.bio || '',
        portfolio_public: Boolean(resume.portfolio_public)
      });
    }
  }, [resume]);

  const savedBookmarkItems = courses.flatMap((c) =>
    (c.lessons || [])
      .filter((l) => bookmarkedLessons.includes(l.id))
      .map((l) => ({ course: c, lesson: l }))
  );
  const levelInfo = getLevelInfo(xp);
  const completedChallenges = challenges.filter(c => {
    const st = challengeProgress[c.id]?.status;
    return st === 'completed' || st === 'approved';
  });
  const totalLessons = courses.reduce((s, c) => s + c.lessons.length, 0);

  const badges = [
    {
      name: 'First Lesson',
      desc: 'Finish any lesson',
      unlocked: completedLessons.length >= 1,
      icon: BookOpen
    },
    {
      name: 'Action Taker',
      desc: 'Complete 1 challenge',
      unlocked: completedChallenges.length >= 1,
      icon: Zap
    },
    {
      name: 'Momentum Builder',
      desc: 'Earn 100+ total XP',
      unlocked: xp >= 100,
      icon: Flame
    },
    {
      name: 'Skill Finisher',
      desc: 'Complete a full path',
      unlocked: courses.some(c =>
        c.lessons.every(l => completedLessons.includes(l.id))
      ),
      icon: Award
    }
  ];

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            PROOF OF GROWTH
          </div>
          <h1>My progress</h1>
          <p className="welcome-copy">
            Every completed lesson, quiz, and challenge builds measurable proof of your skills.
          </p>
        </div>
        <button className="secondary-btn" onClick={onExportProgress}>
          <Download size={15} /> Export progress JSON
        </button>
      </div>

      <section className="xp-banner">
        <div className="xp-level-circle">
          <span>LVL</span>
          <strong>{levelInfo.level}</strong>
        </div>
        <div className="xp-banner-body">
          <div className="xp-banner-top">
            <div>
              <h3>{levelInfo.title}</h3>
              <p>
                {xp} total XP · {levelInfo.toNext > 0 ? `${levelInfo.toNext} XP to next level` : 'Top starter tier reached!'}
              </p>
            </div>
            <strong>{levelInfo.progress}%</strong>
          </div>
          <div className="progress-track xp-track">
            <i style={{ width: `${levelInfo.progress}%` }} />
          </div>
        </div>
      </section>

      <div className="metric-grid compact-metrics">
        <div className="metric-card">
          <div className="metric-icon blue"><BookOpen size={18} /></div>
          <div className="metric-label">Lessons finished</div>
          <strong>{completedLessons.length} / {totalLessons}</strong>
          <span>Across {enrolledIds.length || courses.length} paths</span>
        </div>
        <div className="metric-card">
          <div className="metric-icon orange"><Flame size={18} /></div>
          <div className="metric-label">Active streak</div>
          <strong>{streak} {streak === 1 ? 'day' : 'days'}</strong>
          <span>Keep learning daily</span>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Award size={18} /></div>
          <div className="metric-label">Skills demonstrated</div>
          <strong>{skillsCount}</strong>
          <span>Challenges & full paths</span>
        </div>
        <div className="metric-card">
          <div className="metric-icon violet"><Trophy size={18} /></div>
          <div className="metric-label">Total XP</div>
          <strong>{xp} XP</strong>
          <span>{xpFromServer ? 'Verified server ledger' : 'Earned from real work'}</span>
        </div>
      </div>

      <div className="two-col-panels">
        <section className="panel-card">
          <h3>Learning path progress</h3>
          <div className="progress-rows">
            {courses.map(course => {
              const done = course.lessons.filter(l =>
                completedLessons.includes(l.id)
              ).length;
              const pct = Math.round((done / course.lessons.length) * 100);
              return (
                <button
                  key={course.id}
                  className="progress-list-row"
                  onClick={() => onOpenCourse(course)}
                >
                  <div className="progress-list-top">
                    <strong>{course.title}</strong>
                    <span>{done}/{course.lessons.length} · {pct}%</span>
                  </div>
                  <div className="progress-track">
                    <i style={{ width: `${pct}%` }} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel-card">
          <h3>Skill badges</h3>
          <div className="badge-grid">
            {badges.map(({ name, desc, unlocked, icon: Icon }) => (
              <div className={`badge-item ${unlocked ? 'unlocked' : ''}`} key={name}>
                <div className="badge-icon"><Icon size={18} /></div>
                <div>
                  <strong>{name}</strong>
                  <span>{desc}</span>
                </div>
                {unlocked && <CheckCircle2 size={16} className="badge-check" />}
              </div>
            ))}
          </div>
        </section>
      </div>

      <section className="panel-card" style={{ marginTop: 18 }}>
        <h3>Bookmarked lessons ({savedBookmarkItems.length})</h3>
        {savedBookmarkItems.length === 0 ? (
          <p className="panel-muted">
            Bookmark any lesson inside a course to quickly revise it here on both Web and Mobile.
          </p>
        ) : (
          <div className="evidence-list">
            {savedBookmarkItems.map(({ course, lesson }) => (
              <div className="evidence-item" key={lesson.id}>
                <div>
                  <strong>{lesson.title}</strong>
                  <p>{course.title} · {lesson.duration}</p>
                </div>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => onOpenCourse(course)}
                >
                  Open lesson
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel-card" style={{ marginTop: 18 }}>
        <h3>Submitted challenge evidence</h3>
        {completedChallenges.length === 0 ? (
          <p className="panel-muted">
            No completed challenges yet. Finish your first real-world challenge to build your portfolio here.
          </p>
        ) : (
          <div className="evidence-list">
            {completedChallenges.map(c => {
              const sub = challengeProgress[c.id];
              const isStoragePath = sub.link && !/^https?:\/\//i.test(sub.link);
              return (
                <div className="evidence-item" key={c.id}>
                  <div>
                    <strong>{c.title}</strong>
                    <p>{sub.note || 'Completed all checklist steps.'}</p>
                    {sub.feedback && (
                      <p className="mentor-feedback-line">
                        <strong>Feedback:</strong> {sub.feedback}
                      </p>
                    )}
                    {sub.link && (
                      isStoragePath ? (
                        <button
                          type="button"
                          className="evidence-link evidence-btn-link"
                          onClick={async () => {
                            const url = await getSignedProjectFileUrl(sub.link);
                            if (url) window.open(url, '_blank', 'noopener,noreferrer');
                            else onNotify?.('Could not open submitted file.');
                          }}
                        >
                          <ExternalLink size={13} /> Open private file
                        </button>
                      ) : (
                        <a href={sub.link} target="_blank" rel="noreferrer" className="evidence-link">
                          <ExternalLink size={13} /> Open project link
                        </a>
                      )
                    )}
                  </div>
                  <div className="evidence-actions">
                    <span className="pill-done"><Trophy size={12} /> {c.reward}</span>
                    <button className="secondary-btn" onClick={() => onOpenChallenge(c)}>
                      Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel-card" style={{ marginTop: 18 }}>
        <div className="career-head">
          <div>
            <h3>Skill-to-Career Bridge</h3>
            <p className="panel-muted">
              Suggested learning directions based on your completed lessons and challenges (guidance only, not formal certification).
            </p>
          </div>
          <button
            type="button"
            className="secondary-btn"
            onClick={async () => {
              const summary = [
                'EduSphere Learner Portfolio',
                `XP: ${xp} | Active Streak: ${streak} days | Skills Demonstrated: ${skillsCount}`,
                `Lessons Completed: ${completedLessons.length}/${totalLessons}`,
                `Challenges Completed: ${completedChallenges.map(c => c.title).join(', ') || 'None yet'}`
              ].join('\n');
              try {
                await navigator.clipboard.writeText(summary);
                onNotify?.('Portfolio summary copied to clipboard!');
              } catch {
                onExportProgress();
              }
            }}
          >
            Copy portfolio summary
          </button>
        </div>

        <div className="career-grid">
          {[
            {
              role: 'Python Developer',
              courseId: 1,
              nextSkill: 'Functions, OOP & SQL basics',
              why: 'Hands-on logic and expense tracker practice match entry-level automation roles.'
            },
            {
              role: 'AI / Data Explorer',
              courseId: 2,
              nextSkill: 'Data cleaning & evaluation metrics',
              why: 'Prompting, responsible AI, and pattern thinking build a strong foundation.'
            },
            {
              role: 'Frontend Web Developer',
              courseId: 4,
              nextSkill: 'React hooks, accessibility & deployment',
              why: 'Shipping responsive apps turns concepts into shareable proof of work.'
            },
            {
              role: 'Workplace Communicator',
              courseId: 3,
              nextSkill: 'Executive writing & stakeholder updates',
              why: 'Clear structure amplifies every technical or non-technical skill you build.'
            }
          ].map(item => {
            const matchedCourse = courses.find(c => c.id === item.courseId);
            const done = matchedCourse
              ? matchedCourse.lessons.filter(l => completedLessons.includes(l.id)).length
              : 0;
            const total = matchedCourse?.lessons.length || 1;
            const pct = Math.round((done / total) * 100);
            return (
              <div className="career-card" key={item.role}>
                <div className="career-card-top">
                  <strong>{item.role}</strong>
                  <span className="career-pct">{pct}% match</span>
                </div>
                <p>{item.why}</p>
                <small>Next skill: <strong>{item.nextSkill}</strong></small>
                <div className="progress-track" style={{ marginTop: 8 }}>
                  <i style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="two-col-panels" style={{ marginTop: 18 }}>
        <section className="panel-card">
          <h3>Community Leaderboard</h3>
          {leaderboard.length === 0 ? (
            <p className="panel-muted">
              Complete lessons or projects to appear on the verified XP leaderboard (run migration <code>008_ecosystem_completion.sql</code>).
            </p>
          ) : (
            <div className="evidence-list">
              {leaderboard.map((entry) => (
                <div
                  className={`evidence-item ${entry.is_me ? 'leaderboard-me' : ''}`}
                  key={`${entry.rank}-${entry.display_name}`}
                >
                  <div>
                    <strong>#{entry.rank} · {entry.display_name}{entry.is_me ? ' (You)' : ''}</strong>
                  </div>
                  <span className="pill-done">{entry.total_xp} XP</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <form
          className="panel-card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!onSaveResume) return;
            setSavingResume(true);
            await onSaveResume(resumeDraft);
            setSavingResume(false);
          }}
        >
          <h3>Career Profile & Resume Summary</h3>
          <div className="form-group">
            <label htmlFor="resume-headline">Headline</label>
            <input
              id="resume-headline"
              value={resumeDraft.headline}
              onChange={(e) => setResumeDraft((p) => ({ ...p, headline: e.target.value }))}
              placeholder="e.g., Aspiring Python & AI Developer"
            />
          </div>
          <div className="choice-grid-2" style={{ marginBottom: 12 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="resume-role">Target role</label>
              <input
                id="resume-role"
                value={resumeDraft.target_role}
                onChange={(e) => setResumeDraft((p) => ({ ...p, target_role: e.target.value }))}
                placeholder="e.g., Software Intern"
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="resume-github">GitHub URL</label>
              <input
                id="resume-github"
                type="url"
                value={resumeDraft.github_url}
                onChange={(e) => setResumeDraft((p) => ({ ...p, github_url: e.target.value }))}
                placeholder="https://github.com/you"
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="resume-linkedin">LinkedIn URL</label>
            <input
              id="resume-linkedin"
              type="url"
              value={resumeDraft.linkedin_url}
              onChange={(e) => setResumeDraft((p) => ({ ...p, linkedin_url: e.target.value }))}
              placeholder="https://linkedin.com/in/you"
            />
          </div>
          <div className="form-group">
            <label htmlFor="resume-bio">Short bio</label>
            <textarea
              id="resume-bio"
              rows={2}
              value={resumeDraft.bio}
              onChange={(e) => setResumeDraft((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Briefly highlight your projects and strengths..."
            />
          </div>
          <div className="settings-actions">
            <button type="submit" className="secondary-btn" disabled={savingResume}>
              {savingResume ? 'Saving...' : 'Save career profile'}
            </button>
            {onOpenResumePreview && (
              <button type="button" className="assessment-cta" onClick={onOpenResumePreview}>
                <Download size={14} /> Preview & Print PDF
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export function CommunityView({
  posts,
  displayName,
  initials,
  onCreatePost,
  onToggleLike,
  onAddReply
}) {
  const [filter, setFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState('Projects');
  const [replyOpen, setReplyOpen] = useState(null);
  const [replyText, setReplyText] = useState('');

  const filtered = posts.filter(p => filter === 'All' || p.tag === filter);

  const submitPost = (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onCreatePost({
      title: title.trim(),
      body: body.trim(),
      tag,
      author: displayName,
      initials
    });
    setTitle('');
    setBody('');
  };

  const submitReply = (postId) => {
    if (!replyText.trim()) return;
    onAddReply(postId, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            LEARN TOGETHER
          </div>
          <h1>Community</h1>
          <p className="welcome-copy">
            Share projects, ask questions, and celebrate small wins with fellow learners.
          </p>
        </div>
        <div className="filter-pills">
          {['All', 'Projects', 'Questions', 'Wins'].map(f => (
            <button
              key={f}
              className={`filter-pill ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="community-layout">
        <form className="panel-card composer-card" onSubmit={submitPost}>
          <h3>Share an update</h3>
          <div className="form-group">
            <label htmlFor="post-tag">Topic</label>
            <div className="choice-row">
              {['Projects', 'Questions', 'Wins'].map(option => (
                <button
                  type="button"
                  key={option}
                  className={tag === option ? 'choice selected' : 'choice'}
                  onClick={() => setTag(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="post-title">Title</label>
            <input
              id="post-title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What are you working on or asking?"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="post-body">Details</label>
            <textarea
              id="post-body"
              rows={3}
              value={body}
              onChange={e => setBody(e.target.value)}
              placeholder="Share what you learned, a link, or where you're stuck..."
              required
            />
          </div>
          <button type="submit" className="modal-primary">
            <Send size={15} /> Post to community
          </button>
          <p className="privacy-note">
            <ShieldCheck size={14} /> Posts are saved locally in your browser workspace.
          </p>
        </form>

        <div className="posts-column">
          {filtered.map(post => (
            <article className="panel-card post-card" key={post.id}>
              <div className="post-head">
                <div className="avatar">{post.initials}</div>
                <div>
                  <strong>{post.author}</strong>
                  <span>{post.time}</span>
                </div>
                <span className={`post-tag tag-${post.tag.toLowerCase()}`}>{post.tag}</span>
              </div>
              <h4>{post.title}</h4>
              <p>{post.body}</p>
              <div className="post-actions">
                <button
                  className={`post-action-btn ${post.likedByMe ? 'liked' : ''}`}
                  onClick={() => onToggleLike(post.id)}
                >
                  <Heart size={15} fill={post.likedByMe ? 'currentColor' : 'none'} />
                  {post.likes}
                </button>
                <button
                  className="post-action-btn"
                  onClick={() =>
                    setReplyOpen(replyOpen === post.id ? null : post.id)
                  }
                >
                  <MessageSquare size={15} />
                  {post.replies.length} {post.replies.length === 1 ? 'reply' : 'replies'}
                </button>
              </div>

              {replyOpen === post.id && (
                <div className="replies-box">
                  {post.replies.map(r => (
                    <div className="reply-item" key={r.id}>
                      <strong>{r.author}</strong> <span>· {r.time}</span>
                      <p>{r.text}</p>
                    </div>
                  ))}
                  <div className="reply-form">
                    <input
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      placeholder="Write a helpful reply..."
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          submitReply(post.id);
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => submitReply(post.id)}
                    >
                      Reply
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SettingsView({
  user,
  displayName,
  initials = 'S',
  avatarUrl = '',
  educationLevel = '',
  profileSynced = false,
  needsProfileMigration = false,
  language,
  weeklyGoal,
  reminders,
  onSaveProfile,
  onUploadAvatar,
  onRemoveAvatar,
  onChangeLanguage,
  onChangePreferences,
  onResetProgress,
  onLogout,
  loggingOut,
  onNotify
}) {
  const [nameInput, setNameInput] = useState(displayName);
  const [eduInput, setEduInput] = useState(educationLevel);
  const [saving, setSaving] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [pwdSaving, setPwdSaving] = useState(false);
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  React.useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  React.useEffect(() => {
    setEduInput(educationLevel);
  }, [educationLevel]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    setSaving(true);
    await onSaveProfile({
      fullName: nameInput.trim(),
      educationLevel: eduInput
    });
    setSaving(false);
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !onUploadAvatar) return;
    setAvatarBusy(true);
    await onUploadAvatar(file);
    setAvatarBusy(false);
    e.target.value = '';
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');
    if (newPassword.length < 6) {
      setPwdError('Password must contain at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwdError('Passwords do not match.');
      return;
    }
    setPwdSaving(true);
    try {
      await updateUserPassword(newPassword);
      setNewPassword('');
      setConfirmNewPassword('');
      setPwdSuccess('Password updated successfully.');
      onNotify?.('Account password updated.');
    } catch (err) {
      setPwdError(err.message);
    } finally {
      setPwdSaving(false);
    }
  };

  return (
    <div className="content view-fade">
      <div className="view-header">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            ACCOUNT & PREFERENCES
          </div>
          <h1>Settings</h1>
          <p className="welcome-copy">
            Manage your student profile, security, learning language, weekly goals, and session.
          </p>
        </div>
        <span className={`sync-badge ${profileSynced ? 'ok' : ''}`}>
          <ShieldCheck size={14} />
          {profileSynced
            ? needsProfileMigration
              ? 'Supabase linked (upgrade SQL available)'
              : 'Synced with Supabase'
            : 'Using auth metadata fallback'}
        </span>
      </div>

      <div className="settings-grid">
        <form className="panel-card" onSubmit={handleSave}>
          <h3>Student profile</h3>
          <div className="avatar-upload-row">
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="avatar avatar-lg" />
            ) : (
              <div className="avatar avatar-lg">{initials}</div>
            )}
            <div className="avatar-upload-actions">
              <label className="secondary-btn upload-btn">
                <Camera size={14} />
                <span>{avatarBusy ? 'Uploading...' : 'Upload photo'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleAvatarFile}
                  disabled={avatarBusy}
                  hidden
                />
              </label>
              {avatarUrl && onRemoveAvatar && (
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={onRemoveAvatar}
                  disabled={avatarBusy}
                >
                  <Trash2 size={14} /> Remove
                </button>
              )}
              <small>PNG, JPG, or WebP · Max 2 MB</small>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="settings-name">Full name</label>
            <input
              id="settings-name"
              value={nameInput}
              onChange={e => setNameInput(e.target.value)}
              placeholder="Your display name"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="settings-edu">Education level</label>
            <select
              id="settings-edu"
              className="settings-select"
              value={eduInput}
              onChange={e => setEduInput(e.target.value)}
            >
              <option value="">Select your current stage</option>
              <option value="School student">School student</option>
              <option value="College / Undergraduate">College / Undergraduate</option>
              <option value="Postgraduate">Postgraduate</option>
              <option value="Self-learner / Beginner">Self-learner / Beginner</option>
              <option value="Working professional">Working professional</option>
            </select>
          </div>
          <div className="form-group">
            <label htmlFor="settings-email">Email address</label>
            <input id="settings-email" value={user.email || ''} disabled />
          </div>
          <button type="submit" className="modal-primary" disabled={saving}>
            <UserCheck size={16} />
            {saving ? 'Saving...' : 'Save profile'}
          </button>
          {needsProfileMigration && (
            <p className="privacy-note">
              Run <code>supabase/migrations/002_milestone2_profiles.sql</code> in Supabase SQL Editor to store education level and language directly in <code>public.profiles</code>.
            </p>
          )}
        </form>

        <div className="panel-card">
          <h3>Learning preferences</h3>
          <div className="form-group">
            <label><Globe2 size={13} style={{ verticalAlign: -2, marginRight: 5 }} />Interface language</label>
            <div className="choice-row">
              {['EN', 'HI'].map(lang => (
                <button
                  type="button"
                  key={lang}
                  className={language === lang ? 'choice selected' : 'choice'}
                  onClick={() => onChangeLanguage(lang)}
                >
                  {lang === 'EN' ? 'English (EN)' : 'हिन्दी (HI)'}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Weekly study goal</label>
            <div className="choice-row">
              {['1–2 hours', '3–5 hours', '6+ hours'].map(goal => (
                <button
                  type="button"
                  key={goal}
                  className={weeklyGoal === goal ? 'choice selected' : 'choice'}
                  onClick={() => onChangePreferences({ weeklyGoal: goal, reminders })}
                >
                  {goal}
                </button>
              ))}
            </div>
          </div>

          <label className="toggle-row">
            <div>
              <strong>Daily study nudges</strong>
              <span>Show gentle streak reminders on your overview</span>
            </div>
            <input
              type="checkbox"
              checked={reminders}
              onChange={e =>
                onChangePreferences({ weeklyGoal, reminders: e.target.checked })
              }
            />
          </label>
        </div>

        <form className="panel-card" onSubmit={handleChangePassword}>
          <h3>Security & password</h3>
          <div className="form-group">
            <label htmlFor="settings-new-pwd">New password</label>
            <input
              id="settings-new-pwd"
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              autoComplete="new-password"
              minLength={6}
            />
          </div>
          <div className="form-group">
            <label htmlFor="settings-confirm-pwd">Confirm new password</label>
            <input
              id="settings-confirm-pwd"
              type="password"
              value={confirmNewPassword}
              onChange={e => setConfirmNewPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              minLength={6}
            />
          </div>
          {pwdError && <div className="auth-error" style={{ marginBottom: 10 }}>{pwdError}</div>}
          {pwdSuccess && <div className="auth-success" style={{ marginBottom: 10 }}>{pwdSuccess}</div>}
          <button type="submit" className="secondary-btn" disabled={pwdSaving}>
            {pwdSaving ? 'Updating password...' : 'Update password'}
          </button>
        </form>

        <div className="panel-card">
          <h3>Workspace & session</h3>
          <p className="panel-muted">
            Resetting clears your saved lessons, XP, challenges, and assessment on this device without deleting your Supabase account.
          </p>
          <div className="settings-actions">
            <button type="button" className="secondary-btn" onClick={onResetProgress}>
              <RotateCcw size={15} /> Reset learning progress
            </button>
            <button
              type="button"
              className="logout-top-button"
              onClick={onLogout}
              disabled={loggingOut}
            >
              <LogOut size={16} />
              <span>{loggingOut ? 'Signing out...' : 'Sign out of EduSphere'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
