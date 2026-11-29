// Hộp xác nhận "Đề ôn tập đã sẵn sàng" + màn phủ "Đang mở bài..." (module 09 · Tuấn · 29/11/2026).
// Docs: docs/Review-Che-Do-Tap-Trung.md mục 3.
//   - "Để sau", Esc, bấm ra ngoài: chỉ đóng hộp — KHÔNG tạo lượt làm.
//   - Lượt làm chỉ được tạo khi bấm "Bắt đầu làm bài" (trang cha lo).
// Portal ra <body>: <main> có hiệu ứng transform nên position: fixed bên trong sẽ lệch; z-index cao hơn chatbox.
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

import { isFullscreenSupported } from '../../../utils/fullscreen.js';
import { formatScore } from '../reviewFormat.js';
import styles from '../styles/ReviewStartPage.module.css';

export default function ReviewStartDialog({ title, total, passScore, onLater, onStart }) {
  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onLater();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onLater]);

  return createPortal(
    <div
      className={styles.scrim}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onLater();
      }}
    >
      <div className={`card ${styles.dialog}`} role="dialog" aria-modal="true" aria-labelledby="ready-title">
        <h2 id="ready-title">Đề ôn tập đã sẵn sàng</h2>
        <p>
          <b>{title}</b> · {total} câu
        </p>
        <p className="muted">
          {isFullscreenSupported()
            ? 'Bài làm mở toàn màn hình để bạn tập trung. Nhấn Esc nếu muốn thoát toàn màn hình.'
            : 'Bài làm mở ở chế độ tập trung.'}
        </p>
        <p className="muted">Câu trả lời được lưu tự động, bạn có thể tạm rời và làm tiếp sau.</p>
        {passScore !== null && passScore !== undefined && (
          <p className="muted">Đạt từ {formatScore(passScore)}/10 điểm sẽ được công nhận kỹ năng.</p>
        )}
        <div className={styles.dialogActions}>
          <button type="button" className="btn" onClick={onLater}>
            Để sau
          </button>
          <button type="button" className="btn btn-primary" onClick={onStart} autoFocus>
            Bắt đầu làm bài
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function OpeningScreen() {
  return createPortal(
    <div className={styles.openingScreen} role="status">
      <p>Đang mở bài...</p>
    </div>,
    document.body,
  );
}
