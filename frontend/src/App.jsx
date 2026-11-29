// Component gốc (FĐ2, 07/11/2026).
// Thứ tự bọc: BrowserRouter (điều hướng) → AuthProvider (trạng thái đăng nhập, cần useNavigate) → routes.
import { BrowserRouter, useLocation } from 'react-router-dom';

import AppRoutes from './routes/index.jsx';
import { AuthProvider } from './store/authStore.js';
import TutorFloatingWidget from './features/tutor/components/TutorFloatingWidget.jsx';
import { isExamPath } from './utils/examRoute.js';

// 29/11: đang làm bài ôn tập → ẨN chatbox (không bỏ vẽ, để đoạn chat đang mở không mất).
function FloatingTutor() {
  const { pathname } = useLocation();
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
        <FloatingTutor />
      </AuthProvider>
    </BrowserRouter>
  );
}
