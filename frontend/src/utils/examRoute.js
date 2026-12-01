// Trang làm bài ôn tập — chế độ làm bài tập trung.
// Router (routes/index.jsx) và isExamPath() cùng dùng EXAM_ROUTE để hai chỗ không lệch nhau.
// matchPath so khớp như router: không phân biệt hoa thường, bỏ qua "/" cuối, không khớp /review/:id/result.
import { matchPath } from 'react-router-dom';

export const EXAM_ROUTE = '/review/:attemptId';

export function isExamPath(pathname) {
  return matchPath(EXAM_ROUTE, pathname) !== null;
}
