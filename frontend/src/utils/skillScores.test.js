// Chạy: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { latestBySkill, skillLevel, skillRows } from './skillScores.js';

for (const [score, level] of [
  [0, 'weak'],
  [3.99, 'weak'],
  [4, 'medium'],
  [6, 'medium'],
  [6.99, 'medium'],
  [7, 'strong'],
  [10, 'strong'],
  [null, null],
  [undefined, null],
]) {
  test(`điểm ${score} → ${level}`, () => assert.equal(skillLevel(score), level));
}

const attempt = (skill_id, score, day, extra = {}) => ({
  skill_id,
  skill_name: `Skill ${skill_id}`,
  course_id: null,
  status: 'graded',
  score,
  passed: score >= 6,
  submitted_at: `2026-11-${day}T10:00:00Z`,
  ...extra,
});
const skill = (skill_id, status) => ({ skill_id, skill: `Skill ${skill_id}`, status });

test('lấy lần nộp GẦN NHẤT, không lấy điểm cao nhất; thứ tự đầu vào không quan trọng', () => {
  const latest = latestBySkill([attempt(1, 6, 28), attempt(1, 9, 26), attempt(1, 3, 20)]);
  assert.equal(latest.get(1).score, 6);
  assert.equal(latestBySkill([attempt(1, 3, 20), attempt(1, 6, 28)]).get(1).score, 6);
});

test('bỏ bài ôn theo khóa', () => {
  assert.equal(latestBySkill([attempt(1, 8, 28, { course_id: 494, skill_id: null })]).size, 0);
});

test('chưa đạt, chưa có trong hồ sơ → hiện "Chưa đạt"', () => {
  const [row] = skillRows([], [attempt(5, 3.1, 28)]);
  assert.deepEqual([row.skill, row.status, row.inProfile, row.attempt.score], ['Skill 5', 'failed', false, 3.1]);
});

test('đang chấm, chưa có trong hồ sơ → hiện "đang chấm"', () => {
  const [row] = skillRows([], [attempt(5, null, 28, { status: 'grading', passed: null })]);
  assert.equal(row.status, 'grading');
});

test('đã đạt nhưng người học gỡ khỏi hồ sơ → không hiện lại', () => {
  assert.deepEqual(skillRows([], [attempt(5, 8, 28)]), []);
});

test('lần gần nhất đạt thì bài trượt cũ không làm hiện lại', () => {
  assert.deepEqual(skillRows([], [attempt(5, 8, 28), attempt(5, 2, 20)]), []);
});

test('thứ tự: có bài ôn (mới nhất trước) → Đã biết → Đang học; không lặp kỹ năng', () => {
  const rows = skillRows(
    [skill(1, 'learning'), skill(2, 'known'), skill(3, 'known')],
    [attempt(3, 8, 20), attempt(9, 2, 28)],
  );
  assert.deepEqual(
    rows.map((r) => r.skill_id),
    [9, 3, 2, 1],
  );
});

test('chưa tải được lịch sử → vẫn hiện kỹ năng trong hồ sơ, không có điểm', () => {
  const rows = skillRows([skill(1, 'known')], null);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].attempt, null);
});
