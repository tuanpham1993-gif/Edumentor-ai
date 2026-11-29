// Trạng thái ôn tập của một dòng trong hộp "Ôn tập <kỹ năng>" trên đồ thị lộ trình (module 09 · Tuấn · 29/11/2026).
//   item: { in_progress_attempt_id, last_attempt } — dòng ôn riêng kỹ năng hoặc một khóa.

/** 'in_progress' · 'none' (chưa ôn) · 'grading' · 'passed' · 'failed'. Bài đang làm dở được ưu tiên hiện. */
export function reviewStatus(item) {
  if (item?.in_progress_attempt_id) return 'in_progress';
  const last = item?.last_attempt;
  if (!last) return 'none';
  if (last.status === 'grading') return 'grading';
  return last.passed ? 'passed' : 'failed';
}

/** Còn bài nào đang chấm không (kể cả khi dòng đó đang có bài làm dở) → cần hỏi lại máy chủ. */
export function hasGrading(bySkill) {
  return Object.values(bySkill ?? {}).some((entry) =>
    [entry.skill, ...(entry.courses ?? [])].some((item) => item?.last_attempt?.status === 'grading'),
  );
}
