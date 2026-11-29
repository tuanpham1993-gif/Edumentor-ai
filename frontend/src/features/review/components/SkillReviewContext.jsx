// Dữ liệu ôn tập cho cả đồ thị lộ trình (module 09 · Tuấn · 20/11/2026 — proposals/review-on-graph, bước 2).
// Gọi GET /me/review/skills MỘT lần cho mọi node, các <SkillReviewBadge> đọc chung — không gọi API theo từng node.
//
// Cách gắn (Hòa — trang chi tiết lộ trình):
//   <SkillReviewProvider skillIds={learningPath.nodes.map((n) => n.skill_id)}>
//     ...đồ thị...  // trong SkillNode: <SkillReviewBadge skillId={...} skillName={...} />
//   </SkillReviewProvider>
// Lỗi tải (mất mạng…) → không hiện huy hiệu, KHÔNG làm hỏng đồ thị.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import * as reviewApi from '../../../api/review.api.js';
import { hasGrading } from '../../../utils/reviewStatus.js';

const SkillReviewContext = createContext(null);
const GRADING_POLL_MS = 5000; // 29/11: còn bài đang chấm → hỏi lại cho tới khi có điểm

export function SkillReviewProvider({ skillIds, refreshTrigger = 0, children }) {
  const key = useMemo(() => [...new Set((skillIds ?? []).map(Number))].sort((a, b) => a - b).join(','), [skillIds]);
  const [bySkill, setBySkill] = useState({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!key) return undefined;
    let active = true;
    reviewApi
      .getSkillReviews(key.split(','))
      .then((data) => {
        if (active) setBySkill(Object.fromEntries(data.items.map((item) => [item.skill_id, item])));
      })
      .catch(() => {
        // Giữ dữ liệu đã có (lỗi mạng tạm thời lúc hỏi lại không làm mất huy hiệu); lần đầu lỗi thì vẫn trống.
        // Tạo object mới → còn bài đang chấm thì hẹn hỏi lại tiếp.
        if (active) setBySkill((current) => ({ ...current }));
      });
    return () => {
      active = false;
    };
  }, [key, version, refreshTrigger]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    if (!hasGrading(bySkill)) return undefined;
    const timer = setTimeout(reload, GRADING_POLL_MS);
    return () => clearTimeout(timer);
  }, [bySkill, reload]);
  const value = useMemo(() => ({ bySkill, reload }), [bySkill, reload]);
  return <SkillReviewContext.Provider value={value}>{children}</SkillReviewContext.Provider>;
}

/** Các khóa ôn tập được của một kỹ năng ([] = không có / chưa tải / ngoài Provider). */
export function useSkillReview(skillId) {
  const context = useContext(SkillReviewContext);
  return context?.bySkill[Number(skillId)]?.courses ?? [];
}

/** G2 (22/11): ôn THẲNG theo kỹ năng — { ready, in_progress_attempt_id, last_attempt } hoặc null. */
export function useSkillDirect(skillId) {
  const context = useContext(SkillReviewContext);
  return context?.bySkill[Number(skillId)]?.skill ?? null;
}

/** 21/11 (Q12): "Đến hạn ôn" của kỹ năng — { due, due_at, last_reviewed_at, last_score, … } hoặc null (không xét). */
export function useSkillDue(skillId) {
  const context = useContext(SkillReviewContext);
  return context?.bySkill[Number(skillId)]?.due ?? null;
}
