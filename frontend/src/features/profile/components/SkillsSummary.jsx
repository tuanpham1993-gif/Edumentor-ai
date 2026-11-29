// Khối "Kỹ năng của tôi" trên trang Hồ sơ (FĐ6, 08/11/2026) — thay PendingBlock, theo demo Profile.
// Hiện tối đa 6 dòng + link "Quản lý" → /me/skills.
//   skills : kết quả GET /api/me/skills (null = đang tải) · error: tải lỗi
// 29/11: thêm cột "Điểm" = lần nộp gần nhất của bài ôn theo kỹ năng (lấy từ lịch sử ôn tập, tối đa 50 bài gần
// nhất); hiện cả kỹ năng ôn chưa đạt chưa có trong hồ sơ. Quy tắc ở utils/skillScores.js.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import * as reviewApi from '../../../api/review.api.js';
import { skillLevel, skillRows } from '../../../utils/skillScores.js';
import { formatScore } from '../../review/reviewFormat.js';
import styles from '../styles/SkillsSummary.module.css';

const MAX = 6;
const HISTORY_SIZE = 50; // tối đa API cho phép

const LEVELS = {
  weak: { text: 'Yếu', className: 'weak' },
  medium: { text: 'Trung bình', className: 'medium' },
  strong: { text: 'Mạnh', className: 'strong' },
};

const STATUS = {
  known: { text: 'Đã biết', chip: 'chip-accent' },
  learning: { text: 'Đang học', chip: 'chip-info' },
  failed: { text: 'Chưa đạt', chip: 'chip-danger' },
  grading: { text: 'Đang chấm', chip: '' },
};

function Score({ attempt }) {
  if (!attempt) {
    return (
      <span className={styles.score} title="Chưa ôn theo kỹ năng này">
        —
      </span>
    );
  }
  const level = LEVELS[skillLevel(attempt.score)];
  if (attempt.status === 'grading' || !level) {
    return <span className={`${styles.score} ${styles.level}`}>Đang chấm</span>;
  }
  return (
    <span className={styles.score} title="Điểm lần nộp gần nhất (thang 10)">
      <b>{formatScore(attempt.score)}</b>
      <span className={`${styles.level} ${styles[level.className]}`}>{level.text}</span>
    </span>
  );
}

export default function SkillsSummary({ skills, error }) {
  const [history, setHistory] = useState(null);
  const [historyError, setHistoryError] = useState(false);

  useEffect(() => {
    let alive = true;
    reviewApi
      .getHistory({ size: HISTORY_SIZE })
      .then((data) => alive && setHistory(data.items))
      .catch(() => alive && setHistoryError(true));
    return () => {
      alive = false;
    };
  }, []);

  const ready = !error && skills !== null;
  const rows = ready ? skillRows(skills, history) : [];
  const shown = rows.slice(0, MAX);
  // "+ N kỹ năng khác" dẫn tới trang Quản lý nên chỉ đếm kỹ năng trong hồ sơ chưa hiện ở đây.
  const more = (skills?.length ?? 0) - shown.filter((r) => r.inProfile).length;

  return (
    <section className={`card ${styles.block}`}>
      <div className={styles.head}>
        <h2>Kỹ năng của tôi</h2>
        <span className={styles.scoreTitle}>Điểm</span>
        <Link to="/me/skills" className={`small ${styles.manage}`}>
          Quản lý
        </Link>
      </div>

      {error && <p className="muted small">Không tải được kỹ năng.</p>}
      {historyError && <p className="muted small">Không tải được điểm ôn tập.</p>}

      {!error && skills === null && (
        <div className="stack" style={{ gap: 10 }} aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton" style={{ height: 22 }} />
          ))}
        </div>
      )}

      {ready && rows.length === 0 && (
        <p className={styles.empty}>
          Chưa có kỹ năng nào. <Link to="/me/skills">Thêm kỹ năng →</Link>
        </p>
      )}

      {shown.length > 0 && (
        <ul className={`${styles.list} ${styles.scored}`}>
          {shown.map((row) => (
            <li key={row.skill_id}>
              <span>{row.skill}</span>
              <Score attempt={row.attempt} />
              <span className={`chip ${STATUS[row.status].chip} ${styles.status}`}>{STATUS[row.status].text}</span>
            </li>
          ))}
        </ul>
      )}
      {more > 0 && (
        <Link to="/me/skills" className="small muted">
          + {more} kỹ năng khác
        </Link>
      )}
    </section>
  );
}
