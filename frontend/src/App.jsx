// Component gốc (FĐ2, 07/11/2026).
// Thứ tự bọc: BrowserRouter (điều hướng) → AuthProvider (trạng thái đăng nhập, cần useNavigate) → routes.
import { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';

import { useAuth } from './hooks/useAuth.js';
import { isAdmin } from './routes/homePath.js';
import AppRoutes from './routes/index.jsx';
import { AuthProvider } from './store/authStore.js';
import TutorFloatingWidget from './features/tutor/components/TutorFloatingWidget.jsx';
import { isExamPath } from './utils/examRoute.js';
import { exitFullscreen } from './utils/fullscreen.js';

// 29/11: rời trang làm bài bằng bất kỳ cách nào (nộp, tạm rời, nút quay lại, hết phiên đăng nhập) → thoát toàn
// màn hình. Đặt ở đây vì /login nằm ngoài PageLayout; không đặt trong dọn dẹp của trang làm bài (StrictMode).
function LeaveExamFullscreen() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!isExamPath(pathname)) exitFullscreen();
  }, [pathname]);
  return null;
}

// 29/11: đang làm bài ôn tập → ẨN chatbox (không bỏ vẽ, để đoạn chat đang mở không mất).
function FloatingTutor() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  if (isAdmin(user)) return null; // 29/11: admin không dùng phần học
  return (
    <div hidden={isExamPath(pathname)}>
      <TutorFloatingWidget />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <LeaveExamFullscreen />
        <FloatingTutor />
      </AuthProvider>
    </BrowserRouter>
  );
}
