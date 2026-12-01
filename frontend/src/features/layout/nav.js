// Danh sách mục điều hướng dùng chung cho Header và Footer.
// Đường dẫn theo bộ màn demo. Trang nào chưa làm → routes/index.jsx

export const MAIN_NAV = [
  { to: '/courses', text: 'Khóa học', owner: 'K' },
  { to: '/me/courses', text: 'Khóa học của tôi', owner: 'T' },
  { to: '/me/my-learning-path', text: 'Lộ trình', owner: 'H' }, // đổi tên "My learning path", đưa lên sau Khóa học của tôi
  { to: '/tutor', text: 'AI Tutor', owner: 'T' },
  {
    to: '/me/review-history',
    text: 'Ôn tập',
    owner: 'Tuấn (09)',
    match: [/^\/review\//, /^\/courses\/[^/]+\/review/],
  },
  { to: '/contact', text: 'Liên hệ', owner: 'Tâm' },
];

export const ADMIN_NAV = { to: '/admin', text: 'Quản trị' };

/** Mục đang mở: ưu tiên `match`; nếu không, mục có `to` trùng hoặc là tiền tố dài nhất của đường dẫn. */
export function activeNavItem(items, pathname) {
  const matched = items.find((item) => item.match?.some((re) => re.test(pathname)));
  if (matched) return matched;
  const prefix = items.filter((item) => pathname === item.to || pathname.startsWith(`${item.to}/`));
  return prefix.sort((a, b) => b.to.length - a.to.length)[0] ?? null;
}
