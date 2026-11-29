// Cột "Điểm" của khối "Kỹ năng của tôi" trên Hồ sơ (module 01 · Tuấn · 29/11/2026).
//   - Điểm = lần NỘP GẦN NHẤT của bài ôn THEO KỸ NĂNG (bài ôn theo khóa chia 15 câu cho nhiều kỹ năng → không tính).
//   - Mức: dưới 4 Yếu · 4 đến dưới 7 Trung bình · từ 7 Mạnh.
//   - Kỹ năng đã ôn nhưng chưa đạt, chưa có trong hồ sơ → vẫn HIỆN (không tự thêm vào hồ sơ).

export const LEVEL_MEDIUM_FROM = 4;
export const LEVEL_STRONG_FROM = 7;

/** 3.1 → 'weak' · 4 → 'medium' · 7 → 'strong' · chưa có điểm → null. */
export function skillLevel(score) {
  if (score === null || score === undefined) return null;
  if (score < LEVEL_MEDIUM_FROM) return 'weak';
  return score < LEVEL_STRONG_FROM ? 'medium' : 'strong';
}

const submittedAt = (item) => Date.parse(item.submitted_at ?? item.started_at) || 0;

/** items của GET /me/review-history → Map skill_id → lần nộp gần nhất theo kỹ năng. */
export function latestBySkill(items) {
  const latest = new Map();
  for (const item of items ?? []) {
    if (item.course_id || !item.skill_id) continue;
    const current = latest.get(item.skill_id);
    if (!current || submittedAt(item) > submittedAt(current)) latest.set(item.skill_id, item);
  }
  return latest;
}

/**
 * Dòng hiển thị: kỹ năng trong hồ sơ + kỹ năng đã ôn chưa đạt (hoặc đang chấm) chưa có trong hồ sơ.
 * Có bài ôn lên đầu (mới nhất trước), rồi tới Đã biết, rồi Đang học.
 * → [{ skill_id, skill, status: 'known' | 'learning' | 'failed' | 'grading', inProfile, attempt }]
 */
export function skillRows(skills, historyItems) {
  const latest = latestBySkill(historyItems);
  const rows = (skills ?? []).map((s) => ({
    skill_id: s.skill_id,
    skill: s.skill,
    status: s.status,
    inProfile: true,
    attempt: latest.get(s.skill_id) ?? null,
  }));
  const mine = new Set(rows.map((r) => r.skill_id));
  for (const [skillId, attempt] of latest) {
    // Đã đạt mà không còn trong hồ sơ = người học tự gỡ → không hiện lại.
    if (mine.has(skillId) || attempt.passed === true) continue;
    rows.push({
      skill_id: skillId,
      skill: attempt.skill_name ?? '',
      status: attempt.status === 'grading' ? 'grading' : 'failed',
      inProfile: false,
      attempt,
    });
  }
  const group = (r) => (r.attempt ? 0 : r.status === 'known' ? 1 : 2);
  return rows.sort(
    (a, b) => group(a) - group(b) || (a.attempt && b.attempt ? submittedAt(b.attempt) - submittedAt(a.attempt) : 0),
  );
}
