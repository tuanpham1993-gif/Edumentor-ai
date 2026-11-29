// Chạy: npm test
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

import {
  enterFullscreen,
  exitFullscreen,
  getFullscreenState,
  isFullscreenSupported,
  needsFullscreenLock,
} from './fullscreen.js';

let calls;

function fakeDocument({ enabled = true, active = false, reject = false } = {}) {
  calls = [];
  const doc = {
    fullscreenEnabled: enabled,
    fullscreenElement: active ? {} : null,
    documentElement: {
      async requestFullscreen() {
        calls.push('request');
        if (reject) throw new TypeError('denied');
        doc.fullscreenElement = doc.documentElement;
      },
    },
    async exitFullscreen() {
      calls.push('exit');
      doc.fullscreenElement = null;
    },
  };
  globalThis.document = doc;
  return doc;
}

beforeEach(() => fakeDocument());

test('trình duyệt không hỗ trợ → không gọi gì, không lỗi', async () => {
  fakeDocument({ enabled: false });
  assert.equal(isFullscreenSupported(), false);
  await enterFullscreen();
  await exitFullscreen();
  assert.deepEqual(calls, []);
});

test('bật rồi thoát', async () => {
  await enterFullscreen();
  assert.ok(document.fullscreenElement);
  await exitFullscreen();
  assert.equal(document.fullscreenElement, null);
  assert.deepEqual(calls, ['request', 'exit']);
});

test('không toàn màn hình → KHÔNG gọi exitFullscreen', async () => {
  await exitFullscreen();
  assert.deepEqual(calls, []);
});

test('đang toàn màn hình → không xin bật lần nữa', async () => {
  fakeDocument({ active: true });
  await enterFullscreen();
  assert.deepEqual(calls, []);
});

test('bị từ chối → trả false, không ném lỗi', async () => {
  fakeDocument({ reject: true });
  assert.equal(await enterFullscreen(), false);
  assert.equal(getFullscreenState(), 'off');
  await exitFullscreen();
  assert.deepEqual(calls, ['request']);
});

test('trạng thái: off → pending → active; bấm 2 lần chỉ xin 1 lần', async () => {
  assert.equal(getFullscreenState(), 'off');
  const first = enterFullscreen();
  const second = enterFullscreen();
  assert.equal(await first, true);
  assert.equal(await second, true);
  assert.equal(getFullscreenState(), 'active');
  assert.deepEqual(calls, ['request']);
});

const OUTSIDE = { supported: true, state: 'off', refused: false, submitting: false };

test('ngoài toàn màn hình → khóa bài', () => assert.equal(needsFullscreenLock(OUTSIDE), true));

for (const [name, change] of [
  ['trình duyệt không hỗ trợ', { supported: false }],
  ['đang toàn màn hình', { state: 'active' }],
  ['đang chờ bật', { state: 'pending' }],
  ['trình duyệt đã từ chối', { refused: true }],
  ['đang chấm bài', { submitting: true }],
]) {
  test(`${name} → không khóa`, () => assert.equal(needsFullscreenLock({ ...OUTSIDE, ...change }), false));
}

test('thoát khi yêu cầu bật còn đang chờ → bật xong thì thoát', async () => {
  const entering = enterFullscreen();
  const leaving = exitFullscreen();
  await Promise.all([entering, leaving]);
  assert.equal(document.fullscreenElement, null);
});
