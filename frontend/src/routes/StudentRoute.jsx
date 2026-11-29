// Trang HỌC (khóa học, lộ trình, ôn tập, AI Tutor, hồ sơ học tập): admin → về /admin (Tuấn · 29/11/2026).
// Đặt BÊN TRONG ProtectedRoute (đã đăng nhập). Trang tài khoản (thông tin, mật khẩu, giao diện, email) và trang
// mentor không bọc lớp này. Đây chỉ là lớp giao diện; API quản trị backend đã đòi quyền admin.
import { Navigate, Outlet } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth.js';
import { homePathFor, isAdmin } from './homePath.js';

export default function StudentRoute() {
  const { user } = useAuth();
  if (isAdmin(user)) return <Navigate to={homePathFor(user)} replace />;
  return <Outlet />;
}
