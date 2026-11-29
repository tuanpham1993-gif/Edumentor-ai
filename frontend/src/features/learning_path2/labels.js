// Display labels for AI learning path v2. Values sent to the backend stay in English.

export const CAREER_LEVEL_LABELS = {
  beginner: 'Mới bắt đầu',
  intern: 'Thực tập sinh',
  fresher: 'Fresher',
  junior: 'Junior',
  middle: 'Middle',
  senior: 'Senior',
  lead: 'Lead',
  architect: 'Architect',
  manager: 'Quản lý',
  career_switcher: 'Chuyển ngành',
  student: 'Sinh viên',
};

export const PROFICIENCY_LABELS = {
  basic: 'Cơ bản',
  beginner: 'Mới học',
  intermediate: 'Trung cấp',
  advanced: 'Nâng cao',
  expert: 'Chuyên gia',
};

// Node state from the backend graph (learning_graph.py). Order = legend order.
export const STATE_META = {
  completed: { label: 'Hoàn thành', hint: 'Bạn đã đạt bài ôn tập của kỹ năng này' },
  known: { label: 'Đã biết', hint: 'Bạn đã có kỹ năng này (theo mô tả hoặc hồ sơ)' },
  learning: { label: 'Đang học', hint: 'Đang học trong hồ sơ của bạn' },
  satisfied: { label: 'Đã đủ nền', hint: 'Suy ra từ kỹ năng bạn đã biết' },
  eligible: { label: 'Học ngay', hint: 'Đã đủ kỹ năng tiên quyết, có thể học ngay' },
  locked: { label: 'Chưa mở', hint: 'Cần học kỹ năng tiên quyết trước' },
};

// States the learner already has progress on: green border + status text on the node.
export const PROGRESS_STATES = new Set(['known', 'learning', 'completed']);
// Node có huy hiệu ôn tập: đã có tiến độ, hoặc đã đủ kỹ năng tiên quyết ("Học ngay", "Đã đủ nền" — Tuấn 29/11).
// "Chưa mở" không có: đạt bài sẽ ghi "Đã biết" dù chưa học kỹ năng tiên quyết.
export const REVIEWABLE_STATES = new Set([...PROGRESS_STATES, 'satisfied', 'eligible']);
// States that count as "done" for prerequisites (edge style, eligibility on the detail page).
export const DONE_STATES = new Set(['known', 'satisfied', 'completed']);

export const EVIDENCE_LABELS = {
  explicitly_reported: 'Bạn nêu trong mô tả',
  user_provided_structured: 'Bạn nhập trong biểu mẫu',
  inferred_from_context: 'Suy ra từ ngữ cảnh',
};

export const PERIOD_LABELS = { per_day: '/ ngày', per_week: '/ tuần' };
export const UNIT_LABELS = { hours: 'giờ', minutes: 'phút' };
export const DURATION_UNIT_LABELS = { days: 'ngày', weeks: 'tuần', months: 'tháng', years: 'năm' };

export const label = (map, value, fallback = '—') => (value == null ? fallback : map[value] ?? value);

export function formatHours(value) {
  if (value == null) return null;
  const num = Number(value);
  if (!Number.isFinite(num)) return null;
  return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(1)));
}
