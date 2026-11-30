// Khai báo toàn bộ route của app (module 01 · Tuấn · FĐ2, 07/11/2026).
//
// Cách đọc: <Route element={<Lớp bảo vệ />}> bọc các route con.
//   PublicRoute    — chỉ cho khách (đã đăng nhập → học viên /me, admin /admin); "/" = trang chủ khách (08/11)
//   OpenRoute      — ai cũng xem được: khách có header khách, đã đăng nhập có header học viên (19/11)
//   ProtectedRoute — phải đăng nhập (khách → /login)
//   AdminRoute     — phải là admin
//   MentorRoute    — mentor hoặc admin (Tuấn · G3f 25/11: duyệt câu ôn tập AI soạn)
//   PageLayout     — thêm Header cho các trang bên trong
// Nhóm khác thêm route của mình vào đúng nhóm bảo vệ (vd /courses, /tutor vào ProtectedRoute).
import { Navigate, Route, Routes } from 'react-router-dom';

import ComingSoon from '../features/common/components/ComingSoon.jsx';
import PageLayout from '../features/layout/components/PageLayout.jsx';
import OpenRoute from './OpenRoute.jsx'; // eslint-disable-line no-unused-vars -- dùng khi Khôi chuyển /courses (G1)
import { MAIN_NAV } from '../features/layout/nav.js';
import ForgotPasswordPage from '../features/auth/pages/ForgotPasswordPage.jsx';
import ForgotSentPage from '../features/auth/pages/ForgotSentPage.jsx';
import LoginPage from '../features/auth/pages/LoginPage.jsx';
import RegisterPage from '../features/auth/pages/RegisterPage.jsx';
import ResetExpiredPage from '../features/auth/pages/ResetExpiredPage.jsx';
import ResetPasswordPage from '../features/auth/pages/ResetPasswordPage.jsx';
import HomePage from '../features/home/pages/HomePage.jsx';
import NotFoundPage from '../features/common/pages/NotFoundPage.jsx';
import AppearancePage from '../features/profile/pages/AppearancePage.jsx';
import ChangePasswordPage from '../features/profile/pages/ChangePasswordPage.jsx';
import EmailNotificationsPage from '../features/profile/pages/EmailNotificationsPage.jsx';
import EditProfilePage from '../features/profile/pages/EditProfilePage.jsx';
import ProfilePage from '../features/profile/pages/ProfilePage.jsx';
import SkillBrowsePage from '../features/profile/pages/SkillBrowsePage.jsx';
import SkillsPage from '../features/profile/pages/SkillsPage.jsx';
import ReviewHistoryPage from '../features/review/pages/ReviewHistoryPage.jsx';
import ReviewQuizPage from '../features/review/pages/ReviewQuizPage.jsx';
import ReviewResultPage from '../features/review/pages/ReviewResultPage.jsx';
import ReviewStartPage from '../features/review/pages/ReviewStartPage.jsx';
import CoursesPage from '../features/courses/pages/CoursesPage.jsx';
import MyCoursesPage from '../features/courses/pages/MyCoursesPage.jsx';
import ContactPage from '../features/contact/pages/ContactPage.jsx';
import AdminLayout from '../features/admin/components/AdminLayout.jsx';
import AdminCoursesPage from '../features/admin/pages/AdminCoursesPage.jsx';
import AdminSkillsPage from '../features/admin/pages/AdminSkillsPage.jsx';
import AdminJobRoleCandidate from '../features/admin/pages/AdminJobRoleCandidate.jsx';
import AdminFeedbackPage from '../features/admin/pages/AdminFeedbackPage.jsx';
import AdminUserPathsPage from '../features/admin/pages/AdminUserPathsPage.jsx';
import AdminReviewQuestionsPage from '../features/review-admin/pages/AdminReviewQuestionsPage.jsx'; // Tuấn · duyệt câu AI
import AdminReviewFlagsPage from '../features/review-admin/pages/AdminReviewFlagsPage.jsx'; // Tuấn · bài cần xem lại
import AdminSkillScopesPage from '../features/review-admin/pages/AdminSkillScopesPage.jsx'; // Tuấn · G3.0 phạm vi kỹ năng
import AdminReviewReportsPage from '../features/review-admin/pages/AdminReviewReportsPage.jsx'; // Tuấn · G3f câu bị phản ánh
import AdminReviewMentorsPage from '../features/review-admin/pages/AdminReviewMentorsPage.jsx'; // Tuấn · G3f mentor ôn tập
import AdminAISettingsPage from '../features/admin/pages/AdminAISettingsPage.jsx'; // Cấu hình Gemini AI Key cho Admin
import MentorReviewPage from '../features/mentor-review/pages/MentorReviewPage.jsx'; // Tuấn · G3f mentor duyệt câu
import TutorPage from '../features/tutor/pages/TutorPage.jsx';
import AdminRoute from './AdminRoute.jsx';
import MentorRoute from './MentorRoute.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import PublicRoute from './PublicRoute.jsx';
import StudentRoute from './StudentRoute.jsx';
import { EXAM_ROUTE } from '../utils/examRoute.js';
import MyLearningPathsPage from '../features/learning_path/pages/MyLearningPathPage.jsx';
import LearningPathPreviewPage from '../features/learning_path/pages/LearningPathPreviewPage.jsx';
import LearningPathDetailPage from '../features/learning_path/pages/LearningPathDetailPage.jsx';
import SharedLearningPathPage from '../features/learning_path/pages/SharedLearningPathPage.jsx';
// Lộ trình AI v2 (Hòa): learning_path2 thay cho learning_path (v1 giữ lại, không còn gắn route)
import MyLearningPaths2Page from '../features/learning_path2/pages/MyLearningPaths2Page.jsx';
import PathPreview2Page from '../features/learning_path2/pages/PathPreview2Page.jsx';
import PathDetail2Page from '../features/learning_path2/pages/PathDetail2Page.jsx';
function AdminHomePlaceholder() {
  return <p className="muted">Trang quản trị (Khôi / Tâm / Hòa) — đang phát triển.</p>;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Khách */}
      <Route element={<PublicRoute />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/forgot-sent" element={<ForgotSentPage />} />
      </Route>

      {/* Link trong email: ai cũng mở được, kể cả đang đăng nhập → để NGOÀI mọi lớp bảo vệ */}
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/reset-expired" element={<ResetExpiredPage />} />

      {/* Ai cũng xem được: Lộ trình được chia sẻ */}
      <Route element={<OpenRoute />}>
        <Route path="/shared/learning-paths/:shareCode" element={<SharedLearningPathPage />} />
      </Route>

      {/* Ai cũng xem được (19/11, G1 — BA UC-06 khách xem khóa học). Khôi: khi CoursesPage xử lý được khách
          (nút Lưu / Tham gia → navigate('/login', { state: { from } })), CHUYỂN dòng /courses ở nhóm học viên
          bên dưới lên đây, rồi bỏ comment:
      <Route element={<OpenRoute />}>
        <Route path="/courses" element={<CoursesPage />} />
      </Route>
      */}

      {/* Học viên (đã đăng nhập) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<PageLayout />}>
          <Route path="/me/edit" element={<EditProfilePage />} />
          <Route path="/me/password" element={<ChangePasswordPage />} />
          {/* Cài đặt: Giao diện + Thông báo qua email (11/11) */}
          <Route path="/me/appearance" element={<AppearancePage />} />
          <Route path="/me/email-notifications" element={<EmailNotificationsPage />} />
          {/* 29/11: từ đây là phần học — admin vào thì về /admin. 4 trang tài khoản ở trên admin vẫn dùng. */}
          <Route element={<StudentRoute />}>
          <Route path="/me" element={<ProfilePage />} />
          {/* Ôn tập — module 09 (Tuấn, GĐ4 09/11) */}
          <Route path="/me/review-history" element={<ReviewHistoryPage />} />
          <Route path="/courses/:courseId/review" element={<ReviewStartPage />} />
          <Route path="/skills/:skillId/review" element={<ReviewStartPage />} /> {/* G2: ôn theo kỹ năng */}
          <Route path={EXAM_ROUTE} element={<ReviewQuizPage />} /> {/* chế độ tập trung — utils/examRoute.js */}
          <Route path="/review/:attemptId/result" element={<ReviewResultPage />} />
          {/* Khóa học — module Khôi */}
          <Route path="/courses" element={<CoursesPage />} />
          {/* Khóa học của tôi — module Tâm */}
          <Route path="/me/courses" element={<MyCoursesPage />} />
          {/* AI Tutor — Tâm */}
          <Route path="/tutor" element={<TutorPage />} />
          {/* Liên hệ & Góp ý (Feedback) — Tâm */}
          <Route path="/contact" element={<ContactPage />} />
          {/* Trang của nhóm khác / module 09 chưa làm → "Tạm thời chưa khả dụng" (08/11).
              Nhóm làm xong: thêm <Route path="..." element={<TrangThat />} /> PHÍA TRÊN dòng này
              (React Router chọn route khớp cụ thể nhất, route thật sẽ được dùng). */}
          {/*<Route path="/me/learning-paths" element={<ComingSoon feature={item.text} backTo="/me"/>}*/}
          <Route path="/me/make-learning-path-generate" element={<PathPreview2Page/>}/>
          <Route path="/me/my-learning-path" element={<MyLearningPaths2Page/>}/>
          <Route path="/me/my-learning-path/details/:recordId" element={<PathDetail2Page/>}/>
           {MAIN_NAV
            .filter((item) => item.to !== "/me/my-learning-path")
            .map((item) => (
              <Route
                key={item.to}
                path={item.to}
                element={<ComingSoon feature={item.text} backTo="/me" />}
              />
            ))}
          <Route path="/me/skills" element={<SkillsPage />} />
          <Route path="/me/skills/browse" element={<SkillBrowsePage />} />
          </Route>
        </Route>
      </Route>

      {/* Mentor duyệt câu ôn tập AI soạn — module 09 (Tuấn, G3f 25/11) */}
      <Route element={<MentorRoute />}>
        <Route element={<PageLayout />}>
          <Route path="/mentor/review" element={<MentorReviewPage />} />
        </Route>
      </Route>

      {/* Quản trị */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<Navigate to="/admin/courses" replace />} />
          <Route path="/admin/courses" element={<AdminCoursesPage />} />
          <Route path="/admin/skills" element={<AdminSkillsPage />} />
          <Route path="/admin/base-paths" element={<AdminJobRoleCandidate />} />
          <Route path="/admin/feedback" element={<AdminFeedbackPage />} />
          <Route path="/admin/user-paths" element={<AdminUserPathsPage />} />
          <Route path="/admin/questions" element={<AdminReviewQuestionsPage />} />{/* Tuấn: duyệt câu AI (7.5c) */}
          <Route path="/admin/review-flags" element={<AdminReviewFlagsPage />} />{/* Tuấn: bài cần xem lại (17/11) */}
          <Route path="/admin/skill-scopes" element={<AdminSkillScopesPage />} />{/* Tuấn: phạm vi kỹ năng (G3.0) */}
          <Route path="/admin/review-reports" element={<AdminReviewReportsPage />} />{/* Tuấn: câu bị phản ánh (G3f) */}
          <Route path="/admin/review-mentors" element={<AdminReviewMentorsPage />} />{/* Tuấn: mentor ôn tập (G3f) */}
          <Route path="/admin/ai-settings" element={<AdminAISettingsPage />} />{/* Cấu hình Gemini API Key hệ thống */}
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
