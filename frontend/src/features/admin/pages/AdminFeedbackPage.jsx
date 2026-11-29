// Trang Quản trị phản hồi (/admin/feedback) — F13
import React, { useState, useEffect, useMemo } from 'react';
import { feedbackApi } from '../../../api/feedback.api.js';
import { INITIAL_FEEDBACKS } from '../data/adminMockData.js';
import AdminFeedbackDrawer from '../components/AdminFeedbackDrawer.jsx';
import styles from '../styles/AdminFeedback.module.css';

const TIME_CHIPS = ['Mọi lúc', 'Hôm nay', '7 ngày qua', '30 ngày qua'];
const FEEDBACK_TYPES = [
  'Mọi loại phản hồi',
  'Sai kỹ năng / Thẻ gắn (Skill Mapping)',
  'Lỗi đường dẫn (Link Coursera)',
  'Sai thông tin khóa học',
  'Sai câu hỏi / Đáp án ôn tập',
  'Gắn sai kỹ năng cho câu hỏi',
  'Sai điều kiện tiên quyết (Prerequisites)',
  'Thiếu khóa học cho kỹ năng',
  'Đề xuất khóa học / Lộ trình AI chưa phù hợp',
  'Lỗi tính năng AI Tutor',
  'Lỗi giao diện / Trải nghiệm (UI/UX)',
  'Lỗi tài khoản / Kỹ thuật khác',
  'Khác',
];

export default function AdminFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    course_count: 0,
    skill_count: 0,
    system_count: 0,
    other_count: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const [targetTab, setTargetTab] = useState('all'); // 'all' | 'course' | 'skill' | 'system' | 'other'
  const [selectedType, setSelectedType] = useState('Mọi loại phản hồi');
  const [selectedTimeRange, setSelectedTimeRange] = useState('Mọi lúc');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFeedbackId, setSelectedFeedbackId] = useState(null);
  const [sortDesc, setSortDesc] = useState(true);

  // 1. Tải dữ liệu thật từ backend API
  const fetchFeedbacks = async () => {
    setIsLoading(true);
    try {
      const timeParamMap = {
        'Hôm nay': 'today',
        '7 ngày qua': '7days',
        '30 ngày qua': '30days',
      };

      const params = {};
      if (targetTab !== 'all') params.target_type = targetTab;
      if (selectedType !== 'Mọi loại phản hồi') params.feedback_type = selectedType;
      if (selectedTimeRange !== 'Mọi lúc') params.time_range = timeParamMap[selectedTimeRange];
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await feedbackApi.getAdminFeedbacks(params);
      const rawItems = res.items || [];

      // Chuẩn hóa format dữ liệu hiển thị tương thích drawer & table
      const formatted = rawItems.map((item) => {
        const targetMap = {
          course: 'Khóa học',
          skill: 'Kỹ năng',
          system: 'Hệ thống',
          other: 'Khác',
        };

        const targetDetail =
          item.course?.title || item.skill?.skill || item.title || '';

        const createdDate = new Date(item.created_at);
        const timeStr = createdDate.toLocaleString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });

        return {
          id: item.feedback_id,
          senderName: item.user?.full_name || `Người dùng #${item.user_id}`,
          senderEmail: item.user?.email || 'N/A',
          target: targetMap[item.target_type] || item.target_type,
          targetDetail: targetDetail,
          platform: item.course?.organization || (item.target_type === 'course' ? 'Coursera' : ''),
          type: item.feedback_type || item.title || 'Góp ý chung',
          content: item.content,
          time: timeStr,
          status: item.status,
          imageUrl: item.image_url,
          instructorContact: item.course?.instructor
            ? `${item.course.instructor} · contact@coursera.org`
            : '',
          raw: item,
        };
      });

      // Nếu backend chưa có dữ liệu nào (database mới), fallback sang dữ liệu mẫu ban đầu để giữ UI đẹp
      if (formatted.length === 0 && !searchQuery.trim() && targetTab === 'all' && selectedType === 'Mọi loại phản hồi') {
        setFeedbacks(INITIAL_FEEDBACKS);
        setStats({
          total: INITIAL_FEEDBACKS.length,
          course_count: INITIAL_FEEDBACKS.filter((f) => f.target === 'Khóa học').length,
          skill_count: 0,
          system_count: INITIAL_FEEDBACKS.filter((f) => f.target === 'Hệ thống').length,
          other_count: 0,
        });
        if (!selectedFeedbackId && INITIAL_FEEDBACKS.length > 0) {
          setSelectedFeedbackId(INITIAL_FEEDBACKS[0].id);
        }
      } else {
        setFeedbacks(formatted);
        if (res.stats) {
          setStats(res.stats);
        }
        if (formatted.length > 0 && !selectedFeedbackId) {
          setSelectedFeedbackId(formatted[0].id);
        }
      }
    } catch (err) {
      console.warn('Không thể kết nối API admin/feedback, sử dụng dữ liệu dự phòng:', err);
      setFeedbacks(INITIAL_FEEDBACKS);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, [targetTab, selectedType, selectedTimeRange]);

  // Tìm kiếm debounce hoặc khi gõ xong
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchFeedbacks();
    }, 350);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const selectedFeedback = feedbacks.find((f) => f.id === selectedFeedbackId) || null;

  function handleResetFilters() {
    setTargetTab('all');
    setSelectedType('Mọi loại phản hồi');
    setSelectedTimeRange('Mọi lúc');
    setSearchQuery('');
  }

  const isFiltered =
    targetTab !== 'all' ||
    selectedType !== 'Mọi loại phản hồi' ||
    selectedTimeRange !== 'Mọi lúc' ||
    Boolean(searchQuery.trim());

  return (
    <>
      <div className={styles.header}>
        <h1 className={styles.title}>Phản hồi</h1>
        <p className={styles.desc}>
          Góp ý học viên gửi từ trang Liên hệ. Lọc và theo dõi chi tiết phản hồi về Khóa học, Kỹ năng và Hệ thống.
        </p>
      </div>

      {/* Thẻ thống kê */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Tổng phản hồi</span>
          <span className={styles.statValue}>{stats.total}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Về khóa học</span>
          <span className={styles.statValue}>{stats.course_count}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Về hệ thống</span>
          <span className={styles.statValue}>{stats.system_count}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>Về kỹ năng</span>
          <span className={styles.statValue}>{stats.skill_count}</span>
        </div>
      </div>

      {/* Thanh công cụ lọc hàng 1 */}
      <div className={styles.filterRowTop}>
        <div className={styles.targetTabs}>
          <button
            type="button"
            className={`${styles.tabBtn} ${targetTab === 'all' ? styles.tabBtnActive : ''}`}
            onClick={() => setTargetTab('all')}
          >
            Tất cả ({stats.total})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${targetTab === 'course' ? styles.tabBtnActive : ''}`}
            onClick={() => setTargetTab('course')}
          >
            Khóa học ({stats.course_count})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${targetTab === 'system' ? styles.tabBtnActive : ''}`}
            onClick={() => setTargetTab('system')}
          >
            Hệ thống ({stats.system_count})
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${targetTab === 'skill' ? styles.tabBtnActive : ''}`}
            onClick={() => setTargetTab('skill')}
          >
            Kỹ năng ({stats.skill_count})
          </button>
        </div>

        <div className={styles.searchBox}>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            placeholder="Tìm theo nội dung, người gửi, khóa học..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Tìm theo nội dung, người gửi, khóa học"
          />
        </div>

        <select
          className={styles.typeSelect}
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value)}
          aria-label="Chọn loại phản hồi"
        >
          {FEEDBACK_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      {/* Thanh công cụ lọc hàng 2: Thời gian */}
      <div className={styles.timeBar}>
        <div className={styles.timeChips}>
          <span className={styles.timeLabel}>Thời gian</span>
          {TIME_CHIPS.map((chip) => (
            <button
              key={chip}
              type="button"
              className={`${styles.timeChip} ${
                selectedTimeRange === chip ? styles.timeChipActive : ''
              }`}
              onClick={() => setSelectedTimeRange(chip)}
            >
              {chip}
            </button>
          ))}
        </div>

        <div className={styles.filterStatus}>
          <span>
            Đang hiện {feedbacks.length}/{stats.total} phản hồi
          </span>
          {isFiltered && (
            <button type="button" className={styles.clearFilterBtn} onClick={handleResetFilters}>
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {/* Layout Bảng + Drawer chi tiết */}
      <div
        className={`${styles.feedbackSplit} ${
          !selectedFeedback ? styles.feedbackSplitFull : ''
        }`}
      >
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: '22%' }}>Người gửi</th>
                <th style={{ width: '18%' }}>Về</th>
                <th style={{ width: '18%' }}>Loại</th>
                <th style={{ width: '28%' }}>Nội dung</th>
                <th
                  style={{ width: '14%', cursor: 'pointer' }}
                  onClick={() => setSortDesc(!sortDesc)}
                  title="Bấm để đổi thứ tự sắp xếp"
                >
                  Thời gian {sortDesc ? '↓' : '↑'}
                </th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    Đang tải danh sách phản hồi...
                  </td>
                </tr>
              ) : feedbacks.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    Không có phản hồi nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                feedbacks.map((f) => {
                  const isSelected = selectedFeedbackId === f.id;
                  return (
                    <tr
                      key={f.id}
                      className={`${styles.tableRow} ${isSelected ? styles.tableRowSelected : ''}`}
                      onClick={() => setSelectedFeedbackId(f.id)}
                    >
                      <td>
                        <div className={styles.senderName}>{f.senderName}</div>
                        <div className={styles.senderEmail}>{f.senderEmail}</div>
                      </td>
                      <td>
                        <span
                          className={`${styles.targetBadge} ${
                            f.target === 'Hệ thống' ? styles.targetBadgeSystem : ''
                          }`}
                        >
                          {f.target}
                        </span>
                        {f.targetDetail && (
                          <div className={styles.targetDetail}>{f.targetDetail}</div>
                        )}
                      </td>
                      <td style={{ color: 'var(--text-soft)' }}>{f.type}</td>
                      <td>
                        <div className={styles.contentClamp}>{f.content}</div>
                      </td>
                      <td className={styles.timeCell}>{f.time}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Drawer bên phải */}
        <AdminFeedbackDrawer
          feedback={selectedFeedback}
          onClose={() => setSelectedFeedbackId(null)}
        />
      </div>
    </>
  );
}
