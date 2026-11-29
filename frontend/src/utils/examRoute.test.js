// Chạy: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isExamPath } from './examRoute.js';

for (const path of ['/review/65', '/review/65/', '/REVIEW/65']) {
  test(`${path} là trang làm bài`, () => assert.equal(isExamPath(path), true));
}

for (const path of [
  '/review/65/result',
  '/review/65/result/',
  '/review',
  '/review/',
  '/me/review-history',
  '/courses/312/review',
  '/skills/1111/review',
  '/mentor/review',
  '/tutor',
  '/',
]) {
  test(`${path} không phải trang làm bài`, () => assert.equal(isExamPath(path), false));
}
