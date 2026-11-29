// Chạy: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { hasGrading, reviewStatus } from './reviewStatus.js';

const graded = (passed) => ({ status: 'graded', passed, score: passed ? 8 : 5 });
const grading = { status: 'grading', passed: null, score: null };

for (const [item, expected] of [
  [{ in_progress_attempt_id: 7, last_attempt: null }, 'in_progress'],
  [{ in_progress_attempt_id: 7, last_attempt: grading }, 'in_progress'],
  [{ in_progress_attempt_id: null, last_attempt: null }, 'none'],
  [{ in_progress_attempt_id: null, last_attempt: grading }, 'grading'],
  [{ in_progress_attempt_id: null, last_attempt: graded(true) }, 'passed'],
  [{ in_progress_attempt_id: null, last_attempt: graded(false) }, 'failed'],
]) {
  test(`trạng thái ${expected}`, () => assert.equal(reviewStatus(item), expected));
}

test('không có bài đang chấm → không hỏi lại', () => {
  assert.equal(hasGrading({}), false);
  assert.equal(hasGrading({ 1: { skill: null, courses: [{ last_attempt: graded(true) }] } }), false);
});

test('đang chấm ở dòng ôn riêng hoặc ở một khóa → hỏi lại', () => {
  assert.equal(hasGrading({ 1: { skill: { last_attempt: grading }, courses: [] } }), true);
  assert.equal(hasGrading({ 1: { skill: null, courses: [{ last_attempt: grading }] } }), true);
});

test('bài cũ đang chấm trong khi có bài làm dở vẫn phải hỏi lại', () => {
  const entry = { skill: { in_progress_attempt_id: 9, last_attempt: grading }, courses: [] };
  assert.equal(hasGrading({ 1: entry }), true);
});
