import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './context/AuthContext';
import Auth from './components/Auth';
import CourseModal from './components/CourseModal';
import ChallengeModal from './components/ChallengeModal';
import AssessmentQuizModal from './components/AssessmentQuizModal';
import ResumePreviewModal from './components/ResumePreviewModal';
import AITutorView from './components/AITutorView';
import AdminView from './components/AdminView';
import {
  clearChatHistoryInDb,
  fetchChatHistoryFromDb,
  fetchLearningProgressFromDb,
  syncAchievementToDb,
  syncAssessmentAttemptToDb,
  syncChatMessageToDb,
  syncEnrollmentToDb,
  syncLessonProgressToDb,
  syncProjectSubmissionToDb
} from './services/learningService';
import { fetchPublishedCatalog } from './services/courseService';
import {
  fetchActiveLearningPath,
  fetchAssessmentHistory,
  fetchPublishedAssessments,
  toggleLearningPathItem
} from './services/assessmentService';
import { uploadAvatar } from './services/storageService';
import { checkIsAdmin } from './services/adminService';
import {
  fetchBookmarks,
  fetchLeaderboard,
  fetchNotifications,
  fetchResume,
  fetchServerXpTotal,
  markAllNotificationsRead,
  markNotificationRead,
  saveResume,
  toggleBookmarkInDb
} from './services/ecosystemService';
import {
  AssessmentView,
  ChallengesView,
  CommunityView,
  ExploreView,
  ProgressView,
  SettingsView
} from './components/DashboardViews';
import {
  calculateStreak,
  challenges as fallbackChallenges,
  courses as fallbackCourses,
  initialCommunityPosts,
  recommendPaths
} from './data/content';
import { translations } from './data/translations';
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Compass,
  Flame,
  Globe2,
  GraduationCap,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Play,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  Wifi,
  X,
  Zap
} from 'lucide-react';

const defaultWorkspaceState = {
  enrolledIds: [1],
  completedLessons: [],
  challengeProgress: {},
  assessment: null,
  language: 'EN',
  weeklyGoal: '3–5 hours',
  reminders: true,
  activeDates: [],
  posts: initialCommunityPosts,
  offlineNotes: [],
  chatMessages: [],
  customName: ''
};

function getStorageKey(userId) {
  return `edusphere_workspace_v1_${userId}`;
}

function loadWorkspaceState(userId) {
  try {
    const raw = localStorage.getItem(getStorageKey(userId));
    if (!raw) return defaultWorkspaceState;
    const parsed = JSON.parse(raw);
    return {
      ...defaultWorkspaceState,
      ...parsed,
      posts: Array.isArray(parsed.posts) ? parsed.posts : initialCommunityPosts
    };
  } catch {
    return defaultWorkspaceState;
  }
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function App() {
  const {
    user,
    profile,
    profileSynced,
    needsProfileMigration,
    authLoading,
    passwordRecovery,
    clearPasswordRecovery,
    updateProfile,
    signOut
  } = useAuth();

  const [active, setActive] = useState('Overview');
  const [loggingOut, setLoggingOut] = useState(false);

  const [courses, setCourses] = useState(fallbackCourses);
  const [challenges, setChallenges] = useState(fallbackChallenges);
  const [diagnosticAssessments, setDiagnosticAssessments] = useState([]);
  const [activeLearningPath, setActiveLearningPath] = useState(null);
  const [assessmentHistory, setAssessmentHistory] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [bookmarkedLessons, setBookmarkedLessons] = useState([]);
  const [serverXp, setServerXp] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [resume, setResume] = useState(null);
  const [showResumePreview, setShowResumePreview] = useState(false);

  const [workspace, setWorkspace] = useState(defaultWorkspaceState);
  const [query, setQuery] = useState('');
  const [showAssessment, setShowAssessment] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [activeCourse, setActiveCourse] = useState(null);
  const [activeChallenge, setActiveChallenge] = useState(null);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [tutorContext, setTutorContext] = useState(null);
  const [toast, setToast] = useState('');

  const [answers, setAnswers] = useState({
    goal: 'Build practical skills',
    level: 'Beginner',
    time: '3–5 hours',
    interest: 'Coding & Python'
  });

  const toastTimerRef = useRef(null);
  const searchInputRef = useRef(null);

  const notify = (message) => {
    setToast(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync preferred language from Supabase profile when loaded
  useEffect(() => {
    if (
      profile?.preferred_language &&
      (profile.preferred_language === 'EN' || profile.preferred_language === 'HI')
    ) {
      setWorkspace((prev) =>
        prev.language === profile.preferred_language
          ? prev
          : { ...prev, language: profile.preferred_language }
      );
    }
  }, [profile?.preferred_language]);

  // Load persisted workspace & hydrate from Supabase PostgreSQL when user logs in
  useEffect(() => {
    if (!user?.id) {
      setWorkspace(defaultWorkspaceState);
      setIsAdmin(false);
      setActiveLearningPath(null);
      setAssessmentHistory([]);
      return;
    }
    const loaded = loadWorkspaceState(user.id);
    setWorkspace(loaded);
    if (loaded.assessment) {
      setAnswers({
        goal: loaded.assessment.goal,
        level: loaded.assessment.level,
        time: loaded.assessment.time,
        interest: loaded.assessment.interest || 'Coding & Python'
      });
    }

    fetchPublishedCatalog().then(({ courses: dbCourses, challenges: dbChallenges }) => {
      setCourses(dbCourses);
      setChallenges(dbChallenges);
    });

    fetchPublishedAssessments().then(({ assessments }) => {
      setDiagnosticAssessments(assessments);
    });

    fetchActiveLearningPath(user.id).then(setActiveLearningPath);
    fetchAssessmentHistory(user.id).then(setAssessmentHistory);
    checkIsAdmin(user.id).then(setIsAdmin);
    fetchBookmarks(user.id).then(setBookmarkedLessons);
    fetchServerXpTotal(user.id).then(setServerXp);
    fetchLeaderboard(10).then(setLeaderboard);
    fetchNotifications(user.id).then(setNotifications);
    fetchResume(user.id).then(setResume);

    fetchChatHistoryFromDb(user.id).then((msgs) => {
      if (msgs.length > 0) {
        setWorkspace((prev) => ({ ...prev, chatMessages: msgs }));
      }
    });

    fetchLearningProgressFromDb(user.id).then((db) => {
      if (!db.synced) return;
      setWorkspace((prev) => ({
        ...prev,
        enrolledIds:
          db.enrolledIds.length > 0 ? db.enrolledIds : prev.enrolledIds,
        completedLessons:
          db.completedLessons.length > 0
            ? Array.from(new Set([...prev.completedLessons, ...db.completedLessons]))
            : prev.completedLessons,
        challengeProgress: {
          ...prev.challengeProgress,
          ...db.challengeProgress
        },
        assessment: db.assessment || prev.assessment
      }));
    });
  }, [user?.id]);

  // Persist workspace changes
  useEffect(() => {
    if (!user?.id) return;
    try {
      localStorage.setItem(getStorageKey(user.id), JSON.stringify(workspace));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [workspace, user?.id]);

  // Keyboard shortcuts: Cmd/Ctrl + K focuses search, Escape closes overlays
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setShowAssessment(false);
        setAssessmentResult(null);
        setActiveCourse(null);
        setActiveChallenge(null);
        setActiveQuiz(null);
        setProfileMenuOpen(false);
        setNotifOpen(false);
        setMobileNav(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const updateWorkspace = (updater) => {
    setWorkspace((prev) =>
      typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
    );
  };

  const markActiveToday = (dates) => {
    const d = todayIso();
    return dates.includes(d) ? dates : [...dates, d];
  };

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setProfileMenuOpen(false);
    try {
      await signOut();
      setActive('Overview');
    } catch (error) {
      console.error('Logout failed:', error);
      notify(error?.message || 'Unable to log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };

  const t = translations[workspace.language] || translations.EN;

  const displayName =
    profile?.full_name ||
    workspace.customName ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Student';

  const educationLevel =
    profile?.education_level ||
    user?.user_metadata?.education_level ||
    '';

  const avatarUrl =
    profile?.avatar_url ||
    user?.user_metadata?.avatar_url ||
    '';

  const initials = displayName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');

  const clientCalculatedXp = useMemo(() => {
    const lessonXp = courses.reduce((sum, c) => {
      const count = c.lessons.filter((l) =>
        workspace.completedLessons.includes(l.id)
      ).length;
      return sum + count * c.xpPerLesson;
    }, 0);
    const challengeXp = challenges.reduce((sum, c) => {
      const st = workspace.challengeProgress[c.id]?.status;
      return sum + (st === 'completed' || st === 'approved' ? c.xp : 0);
    }, 0);
    const assessmentXp = workspace.assessment ? 30 : 0;
    const diagnosticXp = assessmentHistory.length > 0 ? 40 : 0;
    return lessonXp + challengeXp + assessmentXp + diagnosticXp;
  }, [courses, challenges, workspace.completedLessons, workspace.challengeProgress, workspace.assessment, assessmentHistory.length]);

  const totalXp = serverXp !== null && serverXp > 0 ? serverXp : clientCalculatedXp;
  const unreadNotifCount = notifications.filter((n) => !n.read_at).length;

  const completedChallengesCount = useMemo(
    () =>
      challenges.filter((c) => {
        const st = workspace.challengeProgress[c.id]?.status;
        return st === 'completed' || st === 'approved';
      }).length,
    [challenges, workspace.challengeProgress]
  );

  const completedCoursesCount = useMemo(
    () =>
      courses.filter((c) =>
        c.lessons.every((l) => workspace.completedLessons.includes(l.id))
      ).length,
    [workspace.completedLessons]
  );

  const skillsCount = completedChallengesCount + completedCoursesCount;
  const streak = useMemo(
    () => calculateStreak(workspace.activeDates),
    [workspace.activeDates]
  );

  const recommendedIds = workspace.assessment?.recommendedCourseIds || [];

  const filteredCourses = useMemo(
    () =>
      courses.filter((course) =>
        (course.title + course.desc + course.category + course.skills.join(' '))
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [query]
  );

  const filteredChallenges = useMemo(
    () =>
      challenges.filter((c) =>
        (c.title + c.skill + c.brief)
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [query]
  );

  // Handlers
  const chooseNav = (name) => {
    setActive(name);
    setMobileNav(false);
    setProfileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openCourse = (course) => {
    updateWorkspace((prev) => ({
      ...prev,
      enrolledIds: prev.enrolledIds.includes(course.id)
        ? prev.enrolledIds
        : [...prev.enrolledIds, course.id]
    }));
    syncEnrollmentToDb(user?.id, course.id);
    setActiveCourse(course);
  };

  const handleToggleBookmark = async (courseId, lessonId) => {
    const isCurrently = bookmarkedLessons.includes(lessonId);
    const next = !isCurrently;
    setBookmarkedLessons((prev) =>
      next ? [...prev, lessonId] : prev.filter((id) => id !== lessonId)
    );
    await toggleBookmarkInDb(user?.id, courseId, lessonId, next);
    notify(next ? 'Lesson bookmarked.' : 'Bookmark removed.');
  };

  const handleSaveResume = async (draft) => {
    const res = await saveResume(user?.id, draft);
    setResume(draft);
    notify(res.synced ? 'Career profile saved to Supabase.' : 'Career profile saved locally (run migration 008).');
  };

  const handleMarkNotifRead = async (notifId) => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === notifId ? { ...n, read_at: new Date().toISOString() } : n
      )
    );
    await markNotificationRead(user?.id, notifId);
  };

  const handleMarkAllNotifRead = async () => {
    const now = new Date().toISOString();
    setNotifications((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || now })));
    await markAllNotificationsRead(user?.id);
  };

  const handleToggleOfflineNote = (lessonId) => {
    updateWorkspace((prev) => {
      const exists = (prev.offlineNotes || []).includes(lessonId);
      const next = exists
        ? prev.offlineNotes.filter((id) => id !== lessonId)
        : [...(prev.offlineNotes || []), lessonId];
      notify(exists ? 'Removed from offline notes.' : 'Lesson note saved for offline reading.');
      return { ...prev, offlineNotes: next };
    });
  };

  const handleAskAITutorFromLesson = (course, lesson) => {
    setTutorContext({
      courseTitle: course.title,
      lessonTitle: lesson.title
    });
    setActiveCourse(null);
    chooseNav('AI Tutor');
  };

  const handleTutorMessage = (msg) => {
    updateWorkspace((prev) => ({
      ...prev,
      chatMessages: [...(prev.chatMessages || []), msg]
    }));
    syncChatMessageToDb(user?.id, msg.role, msg.text);
  };

  const handleClearChat = () => {
    updateWorkspace({ chatMessages: [] });
    clearChatHistoryInDb(user?.id);
    notify('AI Tutor conversation cleared.');
  };

  const handleToggleLesson = (course, lessonId, shouldComplete) => {
    syncLessonProgressToDb(user?.id, course.id, lessonId, shouldComplete);
    if (shouldComplete && workspace.completedLessons.length === 0) {
      syncAchievementToDb(user?.id, {
        title: 'First Lesson',
        description: 'Completed your very first lesson on EduSphere.'
      });
    }
    updateWorkspace((prev) => {
      const exists = prev.completedLessons.includes(lessonId);
      const nextLessons = shouldComplete
        ? exists
          ? prev.completedLessons
          : [...prev.completedLessons, lessonId]
        : prev.completedLessons.filter((id) => id !== lessonId);

      const courseJustFinished =
        shouldComplete &&
        !exists &&
        course.lessons.every((l) => nextLessons.includes(l.id));

      if (courseJustFinished) {
        syncAchievementToDb(user?.id, {
          title: `Completed: ${course.title}`,
          description: 'Finished all lessons in a learning path.'
        });
        notify(`Congratulations! You completed "${course.title}".`);
      }

      return {
        ...prev,
        enrolledIds: prev.enrolledIds.includes(course.id)
          ? prev.enrolledIds
          : [...prev.enrolledIds, course.id],
        completedLessons: nextLessons,
        activeDates: shouldComplete
          ? markActiveToday(prev.activeDates)
          : prev.activeDates
      };
    });
  };

  const handleSaveChallengeProgress = (challengeId, nextState) => {
    syncProjectSubmissionToDb(user?.id, challengeId, nextState);
    updateWorkspace((prev) => ({
      ...prev,
      challengeProgress: {
        ...prev.challengeProgress,
        [challengeId]: nextState
      }
    }));
  };

  const handleCompleteChallenge = (challenge, submission) => {
    const prevStatus = workspace.challengeProgress[challenge.id]?.status;
    const alreadyDone =
      prevStatus === 'completed' || prevStatus === 'approved';

    syncProjectSubmissionToDb(user?.id, challenge.id, {
      ...submission,
      status: 'completed'
    });

    updateWorkspace((prev) => ({
      ...prev,
      challengeProgress: {
        ...prev.challengeProgress,
        [challenge.id]: {
          ...submission,
          status: 'completed',
          completedAt: new Date().toISOString()
        }
      },
      activeDates: markActiveToday(prev.activeDates)
    }));

    setActiveChallenge(null);
    syncAchievementToDb(user?.id, {
      title: 'Action Taker',
      description: `Completed challenge: ${challenge.title}`
    });
    notify(
      alreadyDone
        ? 'Challenge submission updated!'
        : `Challenge completed! +${challenge.xp} XP earned.`
    );
  };

  const handleSubmitAssessment = () => {
    const recs = recommendPaths(answers);
    const savedAssessment = {
      ...answers,
      recommendedCourseIds: recs,
      completedAt: new Date().toISOString()
    };

    updateWorkspace((prev) => ({
      ...prev,
      assessment: savedAssessment,
      weeklyGoal: answers.time,
      activeDates: markActiveToday(prev.activeDates)
    }));

    syncAssessmentAttemptToDb(user?.id, savedAssessment);
    setAssessmentResult(savedAssessment);
    notify('Your personalized learning plan is ready!');
  };

  const handleSaveProfile = async ({ fullName, educationLevel: nextEdu }) => {
    updateWorkspace({ customName: fullName });
    try {
      const res = await updateProfile({
        full_name: fullName,
        education_level: nextEdu
      });
      if (res.needsMigration) {
        notify('Name saved to Supabase! Run 002_milestone2_profiles.sql to also save education level.');
      } else if (res.synced) {
        notify('Profile saved to your Supabase account.');
      } else {
        notify('Display name updated locally (database sync unavailable).');
      }
    } catch {
      notify('Display name updated locally.');
    }
  };

  const handleUploadAvatar = async (file) => {
    try {
      const url = await uploadAvatar(user?.id, file);
      await updateProfile({ avatar_url: url });
      notify('Profile photo updated!');
    } catch (err) {
      notify(err?.message || 'Unable to upload avatar. Ensure migration 006 has been run.');
    }
  };

  const handleRemoveAvatar = async () => {
    try {
      await updateProfile({ avatar_url: null });
      notify('Profile photo removed.');
    } catch {
      notify('Unable to remove avatar.');
    }
  };

  const handleQuizCompleted = () => {
    if (!user?.id) return;
    fetchActiveLearningPath(user.id).then(setActiveLearningPath);
    fetchAssessmentHistory(user.id).then(setAssessmentHistory);
    updateWorkspace((prev) => ({
      ...prev,
      activeDates: markActiveToday(prev.activeDates)
    }));
    notify('Diagnostic graded! Personalized learning path updated.');
  };

  const handleTogglePathItem = async (itemId, completed) => {
    setActiveLearningPath((prev) =>
      prev
        ? {
          ...prev,
          items: (prev.items || []).map((it) =>
            it.id === itemId ? { ...it, completed } : it
          )
        }
        : prev
    );
    await toggleLearningPathItem(user?.id, itemId, completed);
  };

  const handleExportProgress = () => {
    const payload = {
      learner: displayName,
      email: user?.email,
      exportedAt: new Date().toISOString(),
      totalXp,
      streakDays: streak,
      skillsDemonstrated: skillsCount,
      enrolledCourseIds: workspace.enrolledIds,
      completedLessons: workspace.completedLessons,
      assessment: workspace.assessment,
      challenges: workspace.challengeProgress
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `edusphere-progress-${todayIso()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Progress exported as JSON.');
  };

  const handleResetProgress = () => {
    if (
      !window.confirm(
        'Reset your saved lessons, XP, assessment, and challenge submissions?'
      )
    ) {
      return;
    }
    setWorkspace({
      ...defaultWorkspaceState,
      language: workspace.language,
      customName: workspace.customName
    });
    notify('Learning progress reset.');
  };

  const handleCreatePost = ({ title, body, tag, author, initials: postInitials }) => {
    const newPost = {
      id: `post-${Date.now()}`,
      author,
      initials: postInitials,
      tag,
      time: 'Just now',
      title,
      body,
      likes: 0,
      likedByMe: false,
      replies: []
    };
    updateWorkspace((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts]
    }));
    notify('Your post is live in the community.');
  };

  const handleToggleLike = (postId) => {
    updateWorkspace((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
            ...p,
            likedByMe: !p.likedByMe,
            likes: p.likedByMe ? Math.max(0, p.likes - 1) : p.likes + 1
          }
          : p
      )
    }));
  };

  const handleAddReply = (postId, text) => {
    updateWorkspace((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
            ...p,
            replies: [
              ...p.replies,
              {
                id: `rep-${Date.now()}`,
                author: displayName,
                time: 'Just now',
                text
              }
            ]
          }
          : p
      )
    }));
    notify('Reply added.');
  };

  const navItems = [
    { name: 'Overview', icon: LayoutDashboard },
    { name: 'Explore learning', icon: Compass },
    { name: 'Skill assessment', icon: Target },
    { name: 'Real-world challenges', icon: Zap },
    { name: 'My progress', icon: Activity },
    { name: 'AI Tutor', icon: Bot }
  ];

  // Loading screen
  if (authLoading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h2>Loading EduSphere...</h2>
          <p>Please wait while we verify your account.</p>
        </div>
      </div>
    );
  }

  // Show Auth screen when signed out OR handling a password recovery link
  if (!user || passwordRecovery) {
    return (
      <Auth
        initialMode={passwordRecovery ? 'reset' : 'login'}
        onRecoveryComplete={() => {
          clearPasswordRecovery();
          notify('Password updated! Welcome back to EduSphere.');
        }}
      />
    );
  }

  const openAssessmentModal = () => {
    setAssessmentResult(null);
    setShowAssessment(true);
  };

  const toggleLanguage = async () => {
    const next = workspace.language === 'EN' ? 'HI' : 'EN';
    updateWorkspace({ language: next });
    await updateProfile({ preferred_language: next });
    notify(next === 'HI' ? 'भाषा हिन्दी में बदली गई।' : 'Language switched to English.');
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <GraduationCap size={22} />
          </div>
          <div>
            <strong>EduSphere</strong>
            <span>{t.brandTag}</span>
          </div>
          <button
            className="mobile-close icon-button"
            onClick={() => setMobileNav(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <div className="workspace-label">{t.learningSpace}</div>

        <nav aria-label="Primary navigation">
          {navItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${active === name ? 'active' : ''}`}
              onClick={() => chooseNav(name)}
            >
              <Icon size={18} />
              <span>{t.nav[name] || name}</span>
              {name === 'Skill assessment' && !workspace.assessment && (
                <span className="nav-dot" title="Recommended first step" />
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-divider" />

        <div className="workspace-label">{t.yourAccount}</div>

        <button
          className={`nav-item ${active === 'Community' ? 'active' : ''}`}
          onClick={() => chooseNav('Community')}
        >
          <Users size={18} />
          <span>{t.nav.Community}</span>
        </button>

        <button
          className={`nav-item ${active === 'Settings' ? 'active' : ''}`}
          onClick={() => chooseNav('Settings')}
        >
          <Settings size={18} />
          <span>{t.nav.Settings}</span>
        </button>

        {isAdmin && (
          <button
            className={`nav-item ${active === 'Admin Review' ? 'active' : ''}`}
            onClick={() => chooseNav('Admin Review')}
          >
            <ShieldCheck size={18} />
            <span>{t.nav['Admin Review']}</span>
          </button>
        )}

        <div className="sidebar-spacer" />

        <div className="offline-card">
          <div className="offline-icon">
            <Wifi size={17} />
          </div>
          <strong>{t.offlineTitle}</strong>
          <p>{t.offlineCopy}</p>
          <span className="roadmap-label">
            <span /> {t.comingSoon}
          </span>
        </div>

        {/* Account menu trigger */}
        <div className="profile-menu-wrap">
          {profileMenuOpen && (
            <div className="profile-popover" role="menu">
              <div className="popover-user">
                <strong>{displayName}</strong>
                <span>{user.email}</span>
              </div>
              <button
                role="menuitem"
                onClick={() => chooseNav('My progress')}
              >
                <Activity size={15} /> {t.nav['My progress']} ({totalXp} XP)
              </button>
              <button
                role="menuitem"
                onClick={() => chooseNav('Settings')}
              >
                <Settings size={15} /> {t.nav.Settings}
              </button>
              <button
                role="menuitem"
                className="popover-logout"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut size={15} /> {loggingOut ? t.signingOut : t.logout}
              </button>
            </div>
          )}

          <button
            className="profile-mini"
            onClick={() => setProfileMenuOpen((v) => !v)}
            aria-expanded={profileMenuOpen}
            aria-label="Account menu"
          >
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="avatar avatar-img" />
            ) : (
              <div className="avatar">{initials}</div>
            )}
            <div className="profile-mini-text">
              <strong>{displayName}</strong>
              <span>{totalXp} XP · {t.personalSpace}</span>
            </div>
            <ChevronDown
              size={16}
              className={`muted-icon ${profileMenuOpen ? 'rotated' : ''}`}
            />
          </button>
        </div>
      </aside>

      {mobileNav && (
        <button
          className="scrim"
          onClick={() => setMobileNav(false)}
          aria-label="Close navigation"
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu icon-button"
            onClick={() => setMobileNav(true)}
            aria-label="Open menu"
          >
            <Menu />
          </button>

          <div className="breadcrumb">
            <span className="breadcrumb-prefix">
              {t.nav.Overview === 'Overview' ? 'Learning space' : t.learningSpace}{' '}
              <span>/</span>{' '}
            </span>
            <strong>{t.nav[active] || active}</strong>
          </div>

          <div className="top-actions">
            <label className="search-box">
              <Search size={16} />
              <input
                ref={searchInputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                aria-label="Search skills, courses, and challenges"
              />
              {query ? (
                <button
                  type="button"
                  className="search-clear"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              ) : (
                <kbd>⌘ K</kbd>
              )}
            </label>

            <button
              type="button"
              className="mobile-search-toggle icon-button"
              onClick={() => setMobileSearchOpen((v) => !v)}
              aria-label="Toggle search"
              aria-expanded={mobileSearchOpen}
            >
              {mobileSearchOpen ? <X size={18} /> : <Search size={18} />}
            </button>

            <button
              className="language-button"
              onClick={toggleLanguage}
              title="Toggle English / Hindi"
            >
              <Globe2 size={16} />
              <span>{workspace.language}</span>
              <ChevronDown size={13} />
            </button>

            <div className="notif-wrap">
              <button
                type="button"
                className="notif-btn icon-button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                aria-expanded={notifOpen}
              >
                <Bell size={17} />
                {unreadNotifCount > 0 && (
                  <span className="notif-badge">{unreadNotifCount}</span>
                )}
              </button>
              {notifOpen && (
                <div className="notif-popover" role="menu">
                  <div className="notif-head">
                    <strong>Notifications</strong>
                    {unreadNotifCount > 0 && (
                      <button type="button" onClick={handleMarkAllNotifRead}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="notif-empty">You are all caught up.</p>
                  ) : (
                    <div className="notif-list">
                      {notifications.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          className={`notif-item ${n.read_at ? '' : 'unread'}`}
                          onClick={() => handleMarkNotifRead(n.id)}
                        >
                          <strong>{n.title}</strong>
                          <span>{n.body}</span>
                          {n.created_at && (
                            <small className="notif-time">
                              {new Date(n.created_at).toLocaleString([], {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </small>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              className="avatar top-avatar"
              title={`${displayName} (${user.email})`}
              onClick={() => chooseNav('Settings')}
              aria-label="Open profile settings"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt={displayName} className="avatar-top-img" />
              ) : (
                initials
              )}
            </button>

            <button
              className="logout-top-button"
              onClick={handleLogout}
              disabled={loggingOut}
              aria-label="Log out"
              title="Log out"
            >
              <LogOut size={15} />
              <span>{loggingOut ? t.signingOut : t.logout}</span>
            </button>
          </div>
        </header>

        {mobileSearchOpen && (
          <div className="mobile-search-bar">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label="Search skills, courses, and challenges"
              autoFocus
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        )}

        {active === 'Overview' && (
          <div className="content view-fade">
            <section className="welcome-row">
              <div>
                <div className="eyebrow">
                  <span className="eyebrow-line" />
                  {t.eyebrowTop}
                </div>
                <h1>
                  {t.welcomeTitle} <em>{t.welcomeEm}</em>
                </h1>
                <p className="welcome-copy">{t.welcomeCopy}</p>
              </div>
              <button className="assessment-cta" onClick={openAssessmentModal}>
                <Sparkles size={17} />
                {t.findPath}
                <ArrowRight size={16} />
              </button>
            </section>

            <section className="hero-card">
              <div className="hero-copy">
                <div className="hero-pill">
                  <span /> {t.heroPill}
                </div>
                <h2>
                  {t.heroTitle1}
                  <br />
                  <span>{t.heroTitle2}</span>
                </h2>
                <p>{t.heroCopy}</p>
                <div className="hero-buttons">
                  <button className="button-light" onClick={openAssessmentModal}>
                    {t.createPath}
                    <ArrowRight size={16} />
                  </button>
                  <button
                    className="button-ghost"
                    onClick={() =>
                      document
                        .getElementById('how-it-works')
                        ?.scrollIntoView({ behavior: 'smooth' })
                    }
                  >
                    <Play size={15} />
                    {t.seeHow}
                  </button>
                </div>
                <div className="hero-proof">
                  <div className="proof-avatars">
                    <span>R</span>
                    <span>M</span>
                    <span>S</span>
                  </div>
                  <span>{t.heroProof}</span>
                </div>
              </div>

              <div className="hero-visual" aria-label="Illustration of a learning path">
                <div className="orbit orbit-one" />
                <div className="orbit orbit-two" />
                <div className="visual-center">
                  <BrainCircuit size={43} />
                  <span>
                    YOUR
                    <br />
                    POTENTIAL
                  </span>
                </div>
                <div className="float-node node-one">
                  <BookOpen size={18} />
                  <span>Learn</span>
                </div>
                <div className="float-node node-two">
                  <Lightbulb size={18} />
                  <span>Practice</span>
                </div>
                <div className="float-node node-three">
                  <Trophy size={18} />
                  <span>Grow</span>
                </div>
                <div className="visual-caption">A path built around you</div>
              </div>
              <div className="hero-decoration">E</div>
            </section>

            <section className="metric-grid" id="progress">
              <Metric
                icon={Target}
                label={t.learningFocus}
                value={workspace.assessment ? workspace.assessment.goal : t.findYours}
                note={
                  workspace.assessment
                    ? `${workspace.assessment.level} · ${workspace.assessment.time}/wk`
                    : t.startCheck
                }
                color="blue"
                onClick={() =>
                  workspace.assessment
                    ? chooseNav('Skill assessment')
                    : openAssessmentModal()
                }
              />
              <Metric
                icon={BookOpen}
                label={t.learningPaths}
                value={`0${courses.length}`}
                note={`${workspace.enrolledIds.length} active · ${completedCoursesCount} finished`}
                color="violet"
                onClick={() => chooseNav('Explore learning')}
              />
              <Metric
                icon={Flame}
                label={t.yourMomentum}
                value={`${streak} ${streak === 1 ? 'day' : 'days'}`}
                note={
                  workspace.reminders && streak === 0
                    ? `${totalXp} XP · Complete a lesson today`
                    : `${totalXp} XP earned so far`
                }
                color="orange"
                onClick={() => chooseNav('My progress')}
              />
              <Metric
                icon={Award}
                label={t.skillsDemo}
                value={String(skillsCount)}
                note={
                  skillsCount === 0
                    ? 'Complete your first challenge'
                    : `${completedChallengesCount} challenges · ${completedCoursesCount} paths`
                }
                color="green"
                onClick={() => chooseNav('My progress')}
              />
            </section>

            <section className="section-block" id="how-it-works">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">{t.stepsEyebrow}</div>
                  <h2>{t.stepsTitle}</h2>
                  <p>{t.stepsSub}</p>
                </div>
                <button className="text-link" onClick={openAssessmentModal}>
                  {t.personalize}
                  <ArrowUpRight size={16} />
                </button>
              </div>
              <div className="steps-grid">
                <Step
                  number="01"
                  icon={Target}
                  title="Discover"
                  text="Understand your current level, goals, and the skills you want to build."
                  color="blue"
                />
                <Step
                  number="02"
                  icon={BookOpen}
                  title="Learn"
                  text="Follow a clear, bite-sized path with explanations that meet you where you are."
                  color="violet"
                />
                <Step
                  number="03"
                  icon={Zap}
                  title="Apply"
                  text="Solve practical challenges inspired by problems outside the classroom."
                  color="orange"
                />
                <Step
                  number="04"
                  icon={ShieldCheck}
                  title="Show what you know"
                  text="Collect project evidence and demonstrate skills, not just course completion."
                  color="green"
                />
              </div>
            </section>

            <section className="section-block courses-section">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">{t.pathsEyebrow}</div>
                  <h2>{t.pathsTitle}</h2>
                  <p>{t.pathsSub}</p>
                </div>
                <button
                  className="text-link"
                  onClick={() => setShowAllCourses(!showAllCourses)}
                >
                  {showAllCourses ? t.showFeatured : t.exploreAll}
                  <ArrowUpRight size={16} />
                </button>
              </div>

              <div className="course-grid">
                {(showAllCourses
                  ? filteredCourses
                  : filteredCourses.slice(0, 3)
                ).map((course) => {
                  const doneCount = course.lessons.filter((l) =>
                    workspace.completedLessons.includes(l.id)
                  ).length;
                  const pct = Math.round(
                    (doneCount / course.lessons.length) * 100
                  );
                  return (
                    <CourseCard
                      key={course.id}
                      course={course}
                      progress={pct}
                      enrolled={workspace.enrolledIds.includes(course.id)}
                      recommended={recommendedIds.includes(course.id)}
                      onOpen={() => openCourse(course)}
                      t={t}
                    />
                  );
                })}
                {filteredCourses.length === 0 && (
                  <div className="empty-state">
                    No paths match “{query}”. Try another search.
                  </div>
                )}
              </div>
            </section>

            <section className="section-block challenge-section" id="challenges">
              <div className="section-heading">
                <div>
                  <div className="eyebrow">{t.challengesEyebrow}</div>
                  <h2>{t.challengesTitle}</h2>
                  <p>{t.challengesSub}</p>
                </div>
                <span className="challenge-note">
                  <Zap size={15} />
                  {t.weeklyBadge}
                </span>
              </div>

              <div className="challenge-grid">
                {filteredChallenges.map((c, i) => {
                  const st = workspace.challengeProgress[c.id]?.status || 'open';
                  return (
                    <button
                      className="challenge-card"
                      key={c.id}
                      onClick={() => setActiveChallenge(c)}
                    >
                      <div className={`challenge-art ${c.color}`}>
                        <span>{c.icon}</span>
                        <small>FIELD TASK 0{i + 1}</small>
                        {st !== 'open' && (
                          <span className={`status-pill ${st}`}>
                            {st === 'completed' ? t.completed : t.inProgress}
                          </span>
                        )}
                      </div>
                      <div className="challenge-info">
                        <div className="challenge-meta">
                          <span>{c.difficulty}</span>
                          <span>
                            <Clock3 size={13} />
                            {c.time}
                          </span>
                        </div>
                        <h3>{c.title}</h3>
                        <p>{c.skill}</p>
                        <div className="challenge-bottom">
                          <span>
                            <Trophy size={14} />
                            {c.reward}
                          </span>
                          <span className="round-arrow">
                            <ArrowUpRight size={16} />
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
                {filteredChallenges.length === 0 && (
                  <div className="empty-state">
                    No challenges match “{query}”.
                  </div>
                )}
              </div>
            </section>

            <section className="bottom-banner">
              <div className="banner-icon">
                <BrainCircuit size={24} />
              </div>
              <div>
                <strong>{t.bannerTitle}</strong>
                <p>{t.bannerCopy}</p>
              </div>
              <button onClick={openAssessmentModal}>
                {t.buildPath}
                <ArrowRight size={16} />
              </button>
            </section>

            <footer>
              <div className="footer-brand">
                <GraduationCap size={18} />
                EduSphere
              </div>
              <span>{t.footerTag}</span>
              <span>© {new Date().getFullYear()} EduSphere · Built for curious minds</span>
            </footer>
          </div>
        )}

        {active === 'Explore learning' && (
          <ExploreView
            courses={courses}
            query={query}
            enrolledIds={workspace.enrolledIds}
            completedLessons={workspace.completedLessons}
            recommendedIds={recommendedIds}
            onOpenCourse={openCourse}
            onClearSearch={() => setQuery('')}
            t={t}
          />
        )}

        {active === 'Skill assessment' && (
          <AssessmentView
            assessment={workspace.assessment}
            courses={courses}
            completedLessons={workspace.completedLessons}
            diagnosticAssessments={diagnosticAssessments}
            activeLearningPath={activeLearningPath}
            assessmentHistory={assessmentHistory}
            onOpenAssessmentModal={openAssessmentModal}
            onStartQuiz={(diag) => setActiveQuiz(diag)}
            onTogglePathItem={handleTogglePathItem}
            onOpenCourse={openCourse}
          />
        )}

        {active === 'Real-world challenges' && (
          <ChallengesView
            challenges={challenges}
            challengeProgress={workspace.challengeProgress}
            query={query}
            onOpenChallenge={setActiveChallenge}
          />
        )}

        {active === 'My progress' && (
          <ProgressView
            courses={courses}
            challenges={challenges}
            enrolledIds={workspace.enrolledIds}
            completedLessons={workspace.completedLessons}
            bookmarkedLessons={bookmarkedLessons}
            challengeProgress={workspace.challengeProgress}
            leaderboard={leaderboard}
            resume={resume}
            onSaveResume={handleSaveResume}
            onOpenResumePreview={() => setShowResumePreview(true)}
            xp={totalXp}
            xpFromServer={serverXp !== null && serverXp > 0}
            streak={streak}
            skillsCount={skillsCount}
            onOpenCourse={openCourse}
            onOpenChallenge={setActiveChallenge}
            onExportProgress={handleExportProgress}
            onNotify={notify}
          />
        )}

        {active === 'AI Tutor' && (
          <AITutorView
            messages={workspace.chatMessages || []}
            onSendMessage={handleTutorMessage}
            onClearChat={handleClearChat}
            language={workspace.language}
            level={workspace.assessment?.level || 'Beginner'}
            initialContext={tutorContext}
            onClearContext={() => setTutorContext(null)}
          />
        )}

        {active === 'Community' && (
          <CommunityView
            posts={workspace.posts}
            displayName={displayName}
            initials={initials}
            onCreatePost={handleCreatePost}
            onToggleLike={handleToggleLike}
            onAddReply={handleAddReply}
          />
        )}

        {active === 'Settings' && (
          <SettingsView
            user={user}
            displayName={displayName}
            initials={initials}
            avatarUrl={avatarUrl}
            educationLevel={educationLevel}
            profileSynced={profileSynced}
            needsProfileMigration={needsProfileMigration}
            language={workspace.language}
            weeklyGoal={workspace.weeklyGoal}
            reminders={workspace.reminders}
            onSaveProfile={handleSaveProfile}
            onUploadAvatar={handleUploadAvatar}
            onRemoveAvatar={handleRemoveAvatar}
            onChangeLanguage={async (lang) => {
              updateWorkspace({ language: lang });
              await updateProfile({ preferred_language: lang });
              notify(lang === 'HI' ? 'भाषा हिन्दी में बदली गई।' : 'Language set to English.');
            }}
            onChangePreferences={(prefs) => {
              updateWorkspace(prefs);
              notify('Preferences saved.');
            }}
            onResetProgress={handleResetProgress}
            onLogout={handleLogout}
            loggingOut={loggingOut}
            onNotify={notify}
          />
        )}

        {active === 'Admin Review' && isAdmin && (
          <AdminView
            courses={courses}
            challenges={challenges}
            onCoursesChanged={() => {
              fetchPublishedCatalog().then(({ courses: dbCourses, challenges: dbChallenges }) => {
                setCourses(dbCourses);
                setChallenges(dbChallenges);
              });
            }}
            onNotify={notify}
          />
        )}
      </main>

      {/* Skill assessment modal */}
      {showAssessment && (
        <Modal
          title={assessmentResult ? 'Your personalized plan' : 'Build your learning path'}
          subtitle={
            assessmentResult
              ? 'Based on your goals, here are your best starting paths.'
              : 'Four quick answers help us recommend a practical starting point.'
          }
          onClose={() => setShowAssessment(false)}
        >
          {!assessmentResult ? (
            <div className="assessment-form">
              <div className="form-group">
                <label>What do you want to achieve?</label>
                <div className="choice-list">
                  {[
                    'Build practical skills',
                    'Prepare for a career',
                    'Explore a new subject',
                    'Improve academic performance'
                  ].map((v) => (
                    <button
                      type="button"
                      className={answers.goal === v ? 'choice selected' : 'choice'}
                      key={v}
                      onClick={() => setAnswers({ ...answers, goal: v })}
                    >
                      {v}
                      {answers.goal === v && <Check size={16} />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Which topic excites you most?</label>
                <div className="choice-grid-2">
                  {[
                    'Coding & Python',
                    'AI & Data',
                    'Web & Projects',
                    'Career & Communication'
                  ].map((v) => (
                    <button
                      type="button"
                      className={answers.interest === v ? 'choice selected' : 'choice'}
                      key={v}
                      onClick={() => setAnswers({ ...answers, interest: v })}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>Where are you starting from?</label>
                <div className="choice-row">
                  {['Beginner', 'Some experience', 'Confident'].map((v) => (
                    <button
                      type="button"
                      className={answers.level === v ? 'choice selected' : 'choice'}
                      key={v}
                      onClick={() => setAnswers({ ...answers, level: v })}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label>How much time can you give each week?</label>
                <div className="choice-row">
                  {['1–2 hours', '3–5 hours', '6+ hours'].map((v) => (
                    <button
                      type="button"
                      className={answers.time === v ? 'choice selected' : 'choice'}
                      key={v}
                      onClick={() => setAnswers({ ...answers, time: v })}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <button className="modal-primary" onClick={handleSubmitAssessment}>
                Generate my learning plan
                <ArrowRight size={16} />
              </button>

              <p className="privacy-note">
                <ShieldCheck size={14} />
                Saved to your browser workspace and earns +30 starter XP.
              </p>
            </div>
          ) : (
            <div className="assessment-result">
              <div className="result-summary">
                <span>{assessmentResult.goal}</span>
                <span>{assessmentResult.level}</span>
                <span>{assessmentResult.time}/week</span>
              </div>

              <div className="rec-list">
                {assessmentResult.recommendedCourseIds.map((id, idx) => {
                  const course = courses.find((c) => c.id === id);
                  if (!course) return null;
                  const Icon = course.icon;
                  return (
                    <button
                      key={course.id}
                      className="rec-card"
                      onClick={() => {
                        setShowAssessment(false);
                        openCourse(course);
                      }}
                    >
                      <div className={`ws-badge ${course.color}`}>
                        <Icon size={18} />
                      </div>
                      <div className="rec-card-text">
                        <small>{idx === 0 ? 'TOP RECOMMENDATION' : 'ALSO GREAT FOR YOU'}</small>
                        <strong>{course.title}</strong>
                        <span>{course.lessons.length} lessons · {course.duration}</span>
                      </div>
                      <ArrowRight size={16} />
                    </button>
                  );
                })}
              </div>

              <div className="result-actions">
                <button
                  className="secondary-btn"
                  onClick={() => setAssessmentResult(null)}
                >
                  Change answers
                </button>
                <button
                  className="modal-primary"
                  onClick={() => {
                    const top = courses.find(
                      (c) => c.id === assessmentResult.recommendedCourseIds[0]
                    );
                    setShowAssessment(false);
                    if (top) openCourse(top);
                  }}
                >
                  Start top path <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}

      {/* Interactive Course Workspace */}
      {activeCourse && (
        <CourseModal
          key={activeCourse.id}
          course={activeCourse}
          completedLessons={workspace.completedLessons}
          offlineNotes={workspace.offlineNotes || []}
          bookmarkedLessons={bookmarkedLessons}
          onToggleBookmark={handleToggleBookmark}
          onToggleOfflineNote={handleToggleOfflineNote}
          onAskAITutor={handleAskAITutorFromLesson}
          onToggleLesson={handleToggleLesson}
          onClose={() => setActiveCourse(null)}
          onNotify={notify}
        />
      )}

      {/* Interactive Challenge Workspace */}
      {activeChallenge && (
        <ChallengeModal
          key={activeChallenge.id}
          challenge={activeChallenge}
          challengeState={workspace.challengeProgress[activeChallenge.id]}
          userId={user?.id}
          onSaveProgress={handleSaveChallengeProgress}
          onComplete={handleCompleteChallenge}
          onClose={() => setActiveChallenge(null)}
          onNotify={notify}
        />
      )}

      {/* Server-graded Diagnostic Quiz Modal */}
      {activeQuiz && (
        <AssessmentQuizModal
          key={activeQuiz.id}
          assessment={activeQuiz}
          onCompleted={handleQuizCompleted}
          onClose={() => setActiveQuiz(null)}
        />
      )}

      {/* Printable Resume Preview Modal */}
      {showResumePreview && (
        <ResumePreviewModal
          displayName={displayName}
          email={user?.email}
          educationLevel={educationLevel}
          resume={resume}
          courses={courses}
          challenges={challenges}
          completedLessons={workspace.completedLessons}
          challengeProgress={workspace.challengeProgress}
          xp={totalXp}
          onClose={() => setShowResumePreview(false)}
        />
      )}

      {/* Mobile Bottom Navigation Bar (shown on <= 767px) */}
      <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
        {[
          { name: 'Overview', label: t.nav.Overview, icon: LayoutDashboard },
          { name: 'Explore learning', label: t.workspace?.exploreShort || (workspace.language === 'HI' ? 'खोजें' : 'Explore'), icon: Compass },
          { name: 'AI Tutor', label: t.nav['AI Tutor'], icon: Bot },
          { name: 'My progress', label: workspace.language === 'HI' ? 'प्रगति' : 'Progress', icon: Activity }
        ].map(({ name, label, icon: Icon }) => (
          <button
            key={name}
            type="button"
            className={`mobile-bottom-item ${active === name ? 'active' : ''}`}
            onClick={() => chooseNav(name)}
          >
            <Icon size={19} />
            <span>{label}</span>
          </button>
        ))}
        <button
          type="button"
          className={`mobile-bottom-item ${mobileNav ? 'active' : ''}`}
          onClick={() => setMobileNav(true)}
          aria-label="Open full menu"
        >
          <Menu size={19} />
          <span>{workspace.language === 'HI' ? 'मेनू' : 'Menu'}</span>
        </button>
      </nav>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <Check size={17} />
          <span>{toast}</span>
          <button
            className="toast-close"
            onClick={() => setToast('')}
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function Metric({ icon: Icon, label, value, note, color, onClick }) {
  return (
    <button className="metric-card metric-clickable" onClick={onClick}>
      <div className={`metric-icon ${color}`}>
        <Icon size={18} />
      </div>
      <div className="metric-label">{label}</div>
      <strong>{value}</strong>
      <span>{note}</span>
    </button>
  );
}

function Step({ number, icon: Icon, title, text, color }) {
  return (
    <div className="step-card">
      <div className="step-top">
        <span>{number}</span>
        <div className={`step-icon ${color}`}>
          <Icon size={20} />
        </div>
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function CourseCard({ course, progress, enrolled, recommended, onOpen, t }) {
  const Icon = course.icon;
  const done = progress === 100;

  return (
    <article className="course-card">
      <div className={`course-art ${course.color}`}>
        <div className="course-art-top">
          <span>{course.category}</span>
          <span className={`course-tag ${recommended ? 'rec-tag' : ''}`}>
            {recommended ? t.recommended : course.tag}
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
            <BookOpen size={13} />
            {course.lessons.length} lessons
          </span>
          <span>
            <Clock3 size={13} />
            {course.duration}
          </span>
        </div>

        <h3>{course.title}</h3>
        <p>{course.desc}</p>

        {(enrolled || progress > 0) && (
          <div className="progress-wrap">
            <div className="progress-label">
              <span>{done ? t.completed : 'Your progress'}</span>
              <strong>{progress}%</strong>
            </div>
            <div className="progress-track">
              <i style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <button
          className={`course-button ${done ? 'joined' : ''}`}
          onClick={onOpen}
        >
          {done ? (
            <>
              <CheckCircle2 size={15} />
              {t.reviewPath}
            </>
          ) : enrolled || progress > 0 ? (
            <>
              {t.continueLearning}
              <ArrowRight size={15} />
            </>
          ) : (
            <>
              {t.startPath}
              <ArrowRight size={15} />
            </>
          )}
        </button>
      </div>
    </article>
  );
}

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <button
          className="modal-close icon-button"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={19} />
        </button>
        <div className="modal-kicker">
          <Sparkles size={15} />
          EDUSPHERE PERSONALIZATION
        </div>
        <h2>{title}</h2>
        <p className="modal-subtitle">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

export default App;
