// Chạy: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { REVIEWABLE_STATES, STATE_META } from './labels.js';

test('mọi trạng thái trừ "Chưa mở" đều có huy hiệu ôn tập', () => {
  assert.deepEqual([...REVIEWABLE_STATES].sort(), Object.keys(STATE_META).filter((s) => s !== 'locked').sort());
});
