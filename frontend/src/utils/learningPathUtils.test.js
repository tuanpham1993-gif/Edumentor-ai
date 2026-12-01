import assert from 'node:assert/strict';
import test from 'node:test';

import { getLearningPathSummary } from './learningPathUtils.js';

const path = (states, extra = {}) => ({
  status: 'ongoing',
  nodes: [1, 2, 3, 4].map((id) => ({ skill_id: id, is_target: id === 4 })),
  generated_graph: states ? { node_states: states } : null,
  ...extra,
});

test('kỹ năng đích chưa học thì KHÔNG tính là đã xong (lỗi cũ: 1/4 = 25%)', () => {
  const s = getLearningPathSummary(path({ 1: 'eligible', 2: 'locked', 3: 'locked', 4: 'locked' }));
  assert.equal(s.completedSkills, 0);
  assert.equal(s.progressPercentage, 0);
  assert.equal(s.displayStatus, 'not_started');
});

test('chỉ Hoàn thành và Đã biết được tính; Đang học thì chưa', () => {
  const s = getLearningPathSummary(path({ 1: 'completed', 2: 'known', 3: 'learning', 4: 'locked' }));
  assert.equal(s.completedSkills, 2);
  assert.equal(s.totalSkills, 4);
  assert.equal(s.progressPercentage, 50);
  assert.equal(s.displayStatus, 'ongoing');
});

test('trạng thái truyền vào (đang tính từ hồ sơ) được ưu tiên hơn trạng thái lưu lúc tạo', () => {
  const p = path({ 1: 'locked', 2: 'locked', 3: 'locked', 4: 'locked' });
  const s = getLearningPathSummary(p, { 1: 'known', 2: 'known', 3: 'known', 4: 'completed' });
  assert.equal(s.progressPercentage, 100);
});

test('không có trạng thái nào → 0%; trạng thái của lộ trình hoàn thành / bỏ giữ nguyên', () => {
  assert.equal(getLearningPathSummary(path(null)).progressPercentage, 0);
  assert.equal(getLearningPathSummary(path(null, { status: 'completed' })).displayStatus, 'completed');
  assert.equal(getLearningPathSummary(path(null, { status: 'abandoned' })).displayStatus, 'abandoned');
  assert.equal(getLearningPathSummary({ nodes: [] }).progressPercentage, 0);
});
