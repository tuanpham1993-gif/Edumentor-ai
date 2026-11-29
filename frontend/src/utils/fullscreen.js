// Toàn màn hình cho chế độ làm bài tập trung (module 09 · Tuấn · 29/11/2026).
// Docs: docs/Review-Che-Do-Tap-Trung.md mục 5.
//   - Bật cho CẢ TRANG (documentElement) để hộp thoại portal ra <body> vẫn hiện.
//   - Trình duyệt chỉ cho bật ngay trong sự kiện bấm → gọi enterFullscreen() TRƯỚC khi chờ server.
//   - Không hỗ trợ (thường là iPhone Safari) hoặc bị từ chối → bỏ qua, không báo lỗi.
//   - Chỉ gọi exitFullscreen() của trình duyệt khi document.fullscreenElement có giá trị.
import { useSyncExternalStore } from 'react';

let pending = null; // yêu cầu bật đang chờ trình duyệt trả lời
const listeners = new Set(); // báo cho giao diện khi trạng thái "đang chờ" đổi (fullscreenchange không báo)
const notify = () => listeners.forEach((listener) => listener());

export function isFullscreenSupported() {
  return Boolean(globalThis.document?.fullscreenEnabled);
}

/** → Promise<boolean>: true = đang toàn màn hình; false = không hỗ trợ hoặc trình duyệt từ chối. */
export function enterFullscreen() {
  if (!isFullscreenSupported()) return Promise.resolve(false);
  if (document.fullscreenElement) return Promise.resolve(true);
  if (pending) return pending;
  pending = Promise.resolve(document.documentElement.requestFullscreen())
    .then(
      () => Boolean(document.fullscreenElement),
      () => false,
    )
    .finally(() => {
      pending = null;
      notify();
    });
  notify();
  return pending;
}

export function exitFullscreen() {
  const exit = () =>
    globalThis.document?.fullscreenElement
      ? Promise.resolve(document.exitFullscreen()).catch(() => {})
      : Promise.resolve();
  // Đang chờ bật mà đã cần thoát (vd server từ chối rất nhanh) → đợi bật xong rồi thoát.
  return pending ? pending.then(exit) : exit();
}

/** 'active' (toàn màn hình do web bật — F11 không tính được) · 'pending' (đang chờ bật) · 'off'. */
export function getFullscreenState() {
  if (globalThis.document?.fullscreenElement) return 'active';
  return pending ? 'pending' : 'off';
}

/**
 * Có khóa bài không: chỉ khóa khi trình duyệt hỗ trợ, đang ở ngoài toàn màn hình (không tính lúc đang chờ bật),
 * chưa bị trình duyệt từ chối và không đang chấm bài (đã nộp thì không che màn chờ chấm).
 */
export function needsFullscreenLock({ supported, state, refused, submitting }) {
  return supported && state === 'off' && !refused && !submitting;
}

function subscribe(onChange) {
  listeners.add(onChange);
  document.addEventListener('fullscreenchange', onChange);
  return () => {
    listeners.delete(onChange);
    document.removeEventListener('fullscreenchange', onChange);
  };
}

export function useFullscreenState() {
  return useSyncExternalStore(subscribe, getFullscreenState);
}
