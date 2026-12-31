# EduSphere API & Service Documentation

Frontend modules in `src/services/` encapsulate all Supabase calls.

| Service | Primary Functions | Backend Target |
| --- | --- | --- |
| `authService.js` | `signUpWithEmail`, `signInWithEmail`, `signOutUser`, `requestPasswordReset`, `updateUserPassword`, `resendVerificationEmail` | Supabase Auth |
| `profileService.js` | `fetchStudentProfile`, `updateStudentProfile` | `public.profiles` + Auth metadata |
| `storageService.js` | `uploadAvatar`, `uploadProjectSubmissionFile`, `getSignedProjectFileUrl` | `avatars` & `project-submissions` Storage buckets |
| `courseService.js` | `fetchPublishedCatalog`, `unenrollCourseInDb` | `courses`, `lessons`, `projects`, `enrollments` |
| `learningService.js` | `fetchLearningProgressFromDb`, `syncEnrollmentToDb`, `syncLessonProgressToDb`, `syncProjectSubmissionToDb`, `syncAssessmentAttemptToDb`, `fetchChatHistoryFromDb`, `syncChatMessageToDb`, `clearChatHistoryInDb`, `syncAchievementToDb` | Student progress & chat tables |
| `assessmentService.js` | `fetchPublishedAssessments`, `submitQuizAssessment`, `fetchActiveLearningPath`, `toggleLearningPathItem`, `fetchAssessmentHistory` | `assessments`, `questions`, RPC `submit_quiz_assessment`, `learning_paths` |
| `aiService.js` | `askAITutor` | Edge Function `ai-tutor` (with offline fallback) |
| `adminService.js` | `checkIsAdmin`, `fetchAdminSubmissions`, `reviewAdminSubmission` | `user_roles` & `project_submissions` (Admin RLS) |

## Edge Function: `ai-tutor`
- **Endpoint:** `POST /functions/v1/ai-tutor`
- **Auth:** Requires valid Supabase `Authorization: Bearer <jwt>` header
- **Body:** `{ message: string, context?: { level, courseTitle, lessonTitle }, language?: 'EN' | 'HI' }`
- **Response:** `{ reply: string, provider: 'gemini', model: string }`
