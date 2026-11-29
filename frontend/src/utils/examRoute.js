// Trang làm bài ôn tập (module 09 · Tuấn · 29/11/2026) — chế độ làm bài tập trung.
// Router (routes/index.jsx) và isExamPath() cùng dùng EXAM_ROUTE để hai chỗ không lệch nhau.
// matchPath so khớp như router: không phân biệt hoa thường, bỏ qua "/" cuối, không khớp /review/:id/result.
// Docs: docs/Review-Che-Do-Tap-Trung.md mục 4.
import { matchPath } from 'react-router-dom';

export const EXAM_ROUTE = '/review/:attemptId';

export function isExamPath(pathname) {
  return matchPath(EXAM_ROUTE, pathname) !== null;
}
