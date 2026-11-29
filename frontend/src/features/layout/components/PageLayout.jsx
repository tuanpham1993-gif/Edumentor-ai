// Khung trang cho người đã đăng nhập: Header + nội dung trang con (<Outlet />) + Footer.
// (FĐ2; FĐ7 08/11: thêm Footer + nền chuyển động PageBackdrop; đổi trang → nội dung trượt lên lại)
import { Outlet, useLocation } from 'react-router-dom';

import { isExamPath } from '../../../utils/examRoute.js';
import Footer from './Footer.jsx';
import Header from './Header.jsx';
import PageBackdrop from './PageBackdrop.jsx';

export default function PageLayout() {
  const { pathname } = useLocation();
  const exam = isExamPath(pathname); // 29/11: trang làm bài ôn tập → chế độ tập trung, không menu / chân trang

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      <PageBackdrop />
      {!exam && <Header />}
      {/* key = đường dẫn → mỗi lần đổi trang React vẽ lại main → chạy lại hiệu ứng vào trang */}
      {/* Trang làm bài: rộng hơn và chiếm hết chiều cao để căn giữa (ReviewQuizPage .screen) */}
      <main
        key={pathname}
        className="container page-in"
        style={{ width: '100%', ...(exam && { flex: 1, maxWidth: 1360, paddingTop: 24, paddingBottom: 24 }) }}
      >
        <Outlet />
      </main>
      {!exam && <Footer />}
    </div>
  );
}
