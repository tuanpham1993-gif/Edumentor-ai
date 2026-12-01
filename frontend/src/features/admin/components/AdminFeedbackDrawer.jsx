// Drawer chi tiết phản hồi học viên (FĐ Admin · F13, Screen 7)
import React from 'react';
import styles from '../styles/AdminFeedback.module.css';

export default function AdminFeedbackDrawer({ feedback, onClose, onDelete }) {
  if (!feedback) return null;

  const mailtoLink = `mailto:${feedback.senderEmail}?subject=${encodeURIComponent(
    `[EduMentor AI] Phản hồi về góp ý #${feedback.id}`
  )}&body=${encodeURIComponent(
    `Chào ${feedback.senderName},\n\nCảm ơn bạn đã đóng góp ý kiến về "${
      feedback.targetDetail || feedback.target
    }":\n"${feedback.content}"\n\n`
  )}`;

  return (
    <aside className={styles.drawer} aria-label={`Chi tiết phản hồi #${feedback.id}`}>
      <div className={styles.drawerHeader}>
        <h2>Phản hồi #{feedback.id}</h2>
        <button
          type="button"
          className={styles.clearFilterBtn}
          onClick={onClose}
          aria-label="Đóng"
          style={{ textDecoration: 'none', fontSize: '18px', color: 'var(--text-muted)' }}
        >
          ✕
        </button>
      </div>

      <div className={styles.drawerBadges}>
        <span className={styles.badgePill}>{feedback.target}</span>
        <span className={styles.badgeType}>{feedback.type}</span>
      </div>

      <div className={styles.metaList}>
        <span className={styles.metaKey}>Người gửi</span>
        <span className={styles.metaVal}>
          <b>{feedback.senderName}</b>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{feedback.senderEmail}</div>
        </span>

        {/* Khóa học hoặc kỹ năng hoặc tiêu đề liên quan */}
        {feedback.targetDetail && (
          <>
            <span className={styles.metaKey}>
              {feedback.target === 'Kỹ năng' ? 'Kỹ năng' : feedback.target === 'Khóa học' ? 'Khóa học' : 'Đối tượng'}
            </span>
            <span className={styles.metaVal}>
              <b>{feedback.targetDetail}</b> {feedback.platform && `[${feedback.platform}]`}
            </span>
          </>
        )}

        <span className={styles.metaKey}>Thời gian</span>
        <span className={styles.metaVal}>{feedback.time}</span>

        {feedback.raw?.title && feedback.target === 'Khác' && (
          <>
            <span className={styles.metaKey}>Tiêu đề</span>
            <span className={styles.metaVal}>{feedback.raw.title}</span>
          </>
        )}
      </div>

      {/* Nội dung phản hồi đầy đủ */}
      <div className={styles.quoteBox}>
        {feedback.content}
      </div>

      {/* Ảnh minh chứng nếu có đính kèm */}
      {feedback.imageUrl && (
        <div className={styles.drawerImageWrap}>
          <div className={styles.drawerImageTitle}>Ảnh minh chứng đính kèm</div>
          <a href={feedback.imageUrl} target="_blank" rel="noopener noreferrer" title="Bấm để mở ảnh kích thước lớn">
            <img src={feedback.imageUrl} alt="Ảnh minh chứng" className={styles.drawerImg} />
          </a>
        </div>
      )}

      {/* Thông tin liên hệ giảng viên / tổ chức (đối với khóa học) */}
      {feedback.instructorContact && (
        <div className={styles.instructorCard}>
          <span className={styles.instructorLabel}>Liên hệ của khóa học</span>
          <span className={styles.instructorVal}>{feedback.instructorContact}</span>
        </div>
      )}

      {/* Các nút hành động (Trả lời email + Xóa phản hồi có backup) */}
      <div className={styles.drawerActions}>
        <a href={mailtoLink} className={styles.replyEmailBtn}>
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="20" height="16" x="2" y="4" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
          Trả lời qua email
        </a>

        {onDelete && (
          <button
            type="button"
            className={styles.deleteFeedbackBtn}
            onClick={() => onDelete(feedback)}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
            Xóa phản hồi này
          </button>
        )}
      </div>
    </aside>
  );
}
