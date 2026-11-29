import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../hooks/useAuth.js';
import { feedbackApi } from '../../../api/feedback.api.js';
import { getCourses } from '../../../api/courses.api.js';
import { getSkills } from '../../../api/skill.api.js';
import styles from '../styles/ContactPage.module.css';

// Danh sách loại phản hồi theo 4 đối tượng nghiệp vụ chuẩn của EduMentor AI
const FEEDBACK_OPTIONS = {
  course: [
    'Sai kỹ năng / Thẻ gắn (Skill Mapping)',
    'Lỗi đường dẫn (Link Coursera)',
    'Sai thông tin khóa học',
    'Khác',
  ],
  skill: [
    'Sai câu hỏi / Đáp án ôn tập',
    'Gắn sai kỹ năng cho câu hỏi',
    'Sai điều kiện tiên quyết (Prerequisites)',
    'Thiếu khóa học cho kỹ năng',
  ],
  system: [
    'Đề xuất khóa học / Lộ trình AI chưa phù hợp',
    'Lỗi tính năng AI Tutor',
    'Lỗi giao diện / Trải nghiệm (UI/UX)',
    'Lỗi tài khoản / Kỹ thuật khác',
  ],
  other: [],
};

export default function ContactPage() {
  const { user, status } = useAuth();
  const isAuthenticated = status === 'authenticated';

  const [targetType, setTargetType] = useState('course'); // 'course' | 'skill' | 'system' | 'other'
  const [courses, setCourses] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [feedbackType, setFeedbackType] = useState(FEEDBACK_OPTIONS.course[0]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState(null); // { type: 'success' | 'error', text: '' }

  // 1. Tải danh sách khóa học và kỹ năng từ hệ thống
  useEffect(() => {
    let isMounted = true;

    getCourses({ page: 1, page_size: 50 })
      .then((res) => {
        if (!isMounted) return;
        const list = res.data || res.items || [];
        setCourses(list);
        if (list.length > 0 && !selectedCourseId) {
          setSelectedCourseId(list[0].course_id);
        }
      })
      .catch((err) => console.error('Lỗi tải danh mục khóa học:', err));

    getSkills({ limit: 100 })
      .then((res) => {
        if (!isMounted) return;
        const data = res.data?.items || res.data || [];
        setSkills(data);
        if (data.length > 0 && !selectedSkillId) {
          setSelectedSkillId(data[0].skill_id);
        }
      })
      .catch((err) => console.error('Lỗi tải danh mục kỹ năng:', err));

    return () => {
      isMounted = false;
    };
  }, []);

  // Đổi targetType -> cập nhật feedbackType mặc định
  const handleTargetChange = (type) => {
    setTargetType(type);
    setAlert(null);
    if (type === 'course') {
      setFeedbackType(FEEDBACK_OPTIONS.course[0]);
    } else if (type === 'skill') {
      setFeedbackType(FEEDBACK_OPTIONS.skill[0]);
    } else if (type === 'system') {
      setFeedbackType(FEEDBACK_OPTIONS.system[0]);
    } else {
      setFeedbackType('');
    }
  };

  // Khóa học hiện đang được chọn
  const currentCourse = courses.find((c) => String(c.course_id) === String(selectedCourseId)) || null;

  // Xử lý chọn ảnh đính kèm (chuyển sang base64 data url để gửi)
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setAlert({ type: 'error', text: 'Kích thước ảnh đính kèm không được vượt quá 2MB.' });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
      setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageUrl('');
  };

  // Submit Feedback
  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert(null);

    if (!content.trim()) {
      setAlert({ type: 'error', text: 'Vui lòng nhập nội dung phản hồi chi tiết.' });
      return;
    }

    if (targetType === 'other' && !title.trim()) {
      setAlert({ type: 'error', text: 'Vui lòng nhập tiêu đề cho phản hồi mục Khác.' });
      return;
    }

    if (targetType === 'course' && !selectedCourseId) {
      setAlert({ type: 'error', text: 'Vui lòng chọn khóa học từ danh sách có sẵn.' });
      return;
    }

    if (targetType === 'skill' && !selectedSkillId) {
      setAlert({ type: 'error', text: 'Vui lòng chọn kỹ năng từ danh sách có sẵn.' });
      return;
    }

    const payload = {
      target_type: targetType,
      feedback_type: targetType !== 'other' ? feedbackType : null,
      title: title.trim() || null,
      content: content.trim(),
      image_url: imageUrl || null,
      course_id: targetType === 'course' ? Number(selectedCourseId) : null,
      skill_id: targetType === 'skill' ? Number(selectedSkillId) : null,
    };

    setIsSubmitting(true);
    try {
      await feedbackApi.createFeedback(payload);
      setAlert({
        type: 'success',
        text: 'Cảm ơn bạn! Phản hồi đã được gửi thành công tới ban quản trị EduMentor AI.',
      });
      setContent('');
      setTitle('');
      setImagePreview(null);
      setImageUrl('');
    } catch (err) {
      console.error('Lỗi gửi feedback:', err);
      const detail = err.response?.data?.detail || 'Không thể gửi phản hồi lúc này. Vui lòng thử lại sau.';
      setAlert({ type: 'error', text: detail });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.contactPage}>
      {/* Header section */}
      <div className={styles.headerSection}>
        <h1 className={styles.pageTitle}>Liên hệ & góp ý</h1>
        <p className={styles.pageSubtitle}>
          {isAuthenticated ? (
            <>
              Bạn đang đăng nhập với tài khoản <span className={styles.userEmailHighlight}>{user?.email}</span>. Hệ thống tự gắn tài khoản này vào phản hồi, không cần nhập họ tên hay email.
            </>
          ) : (
            'Đóng góp ý kiến giúp EduMentor AI ngày càng hoàn thiện lộ trình học và trải nghiệm của bạn.'
          )}
        </p>
      </div>

      <div className={styles.mainGrid}>
        {/* Form bên trái */}
        <div className={styles.formCard}>
          <h2 className={styles.cardTitle}>Gửi phản hồi</h2>

          {alert && (
            <div
              className={`${styles.alertMessage} ${
                alert.type === 'success' ? styles.alertSuccess : styles.alertError
              }`}
            >
              {alert.text}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* 1. Chọn loại đối tượng (4 nhóm theo nghiệp vụ) */}
            <div className={styles.formGroup}>
              <label className={styles.fieldLabel}>Bạn muốn phản hồi về</label>
              <div className={styles.targetGrid}>
                {[
                  { key: 'course', label: 'Một khóa học' },
                  { key: 'skill', label: 'Một kỹ năng' },
                  { key: 'system', label: 'Hệ thống EduMentor AI' },
                  { key: 'other', label: 'Chủ đề khác' },
                ].map((item) => (
                  <div
                    key={item.key}
                    className={`${styles.targetOption} ${
                      targetType === item.key ? styles.targetOptionActive : ''
                    }`}
                    onClick={() => handleTargetChange(item.key)}
                  >
                    <div className={styles.radioCircle}>
                      {targetType === item.key && <div className={styles.radioDot} />}
                    </div>
                    <span className={styles.targetText}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* 2A. Chọn khóa học nếu target = course */}
            {targetType === 'course' && (
              <div className={styles.formGroup}>
                <label className={styles.fieldLabel} htmlFor="selectCourse">
                  Chọn khóa học
                </label>
                <select
                  id="selectCourse"
                  className={styles.selectInput}
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                >
                  {courses.map((c) => (
                    <option key={c.course_id} value={c.course_id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 2B. Chọn kỹ năng nếu target = skill */}
            {targetType === 'skill' && (
              <div className={styles.formGroup}>
                <label className={styles.fieldLabel} htmlFor="selectSkill">
                  Chọn kỹ năng
                </label>
                <select
                  id="selectSkill"
                  className={styles.selectInput}
                  value={selectedSkillId}
                  onChange={(e) => setSelectedSkillId(e.target.value)}
                >
                  {skills.map((s) => (
                    <option key={s.skill_id} value={s.skill_id}>
                      {s.skill}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 3. Tiêu đề (Bắt buộc với Other, tùy chọn với loại khác) */}
            {targetType === 'other' && (
              <div className={styles.formGroup}>
                <label className={styles.fieldLabel} htmlFor="feedbackTitle">
                  Tiêu đề <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  id="feedbackTitle"
                  type="text"
                  className={styles.textInput}
                  placeholder="Nhập tiêu đề phản hồi..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={255}
                />
              </div>
            )}

            {/* 4. Chọn loại phản hồi cụ thể (nếu không phải Other) */}
            {targetType !== 'other' && (
              <div className={styles.formGroup}>
                <label className={styles.fieldLabel} htmlFor="selectFeedbackType">
                  Loại phản hồi
                </label>
                <select
                  id="selectFeedbackType"
                  className={styles.selectInput}
                  value={feedbackType}
                  onChange={(e) => setFeedbackType(e.target.value)}
                >
                  {FEEDBACK_OPTIONS[targetType]?.map((typeStr) => (
                    <option key={typeStr} value={typeStr}>
                      {typeStr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* 5. Nội dung chi tiết */}
            <div className={styles.formGroup}>
              <label className={styles.fieldLabel} htmlFor="feedbackContent">
                Nội dung
              </label>
              <textarea
                id="feedbackContent"
                className={styles.textareaInput}
                placeholder="Ví dụ: phần bài giảng tuần 3 thiếu ví dụ..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                maxLength={1000}
                required
              />
              <div className={styles.charCount}>{content.length}/1000</div>
            </div>

            {/* 6. Đính kèm ảnh minh chứng */}
            <div className={styles.imageUploadSection}>
              <label className={styles.fieldLabel}>Ảnh minh chứng (tùy chọn, tối đa 2MB)</label>
              <div className={styles.fileInputWrapper}>
                <label className={styles.uploadBtn}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  Đính kèm ảnh minh chứng
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>

              {imagePreview && (
                <div className={styles.imagePreview}>
                  <img src={imagePreview} alt="Ảnh minh chứng đính kèm" />
                  <button
                    type="button"
                    className={styles.removeImageBtn}
                    onClick={handleRemoveImage}
                    title="Xóa ảnh"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* 7. Nút gửi */}
            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Đang gửi...' : 'Gửi phản hồi'}
            </button>
          </form>
        </div>

        {/* Cột thông tin liên hệ bên phải (Khớp 100% Mockup UI) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Thông tin khóa học nếu đang chọn mục Khóa học */}
          {targetType === 'course' && (
            <div className={styles.sideCard}>
              <h3 className={styles.sideCardTitle}>Thông tin liên hệ của khóa học</h3>
              <p className={styles.sideCardSub}>Khóa học: {currentCourse?.title || 'Đang chọn...'}</p>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>👤</span>
                <span className={styles.infoLabel}>Người đăng / giảng viên</span>
                <span className={styles.infoVal}>{currentCourse?.instructor || 'TS. Lê Minh Quân'}</span>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>✉</span>
                <span className={styles.infoLabel}>Email</span>
                <span className={styles.infoVal}>
                  <a href="mailto:quan.le@datacourse.vn" className={styles.emailLink}>
                    quan.le@datacourse.vn
                  </a>
                </span>
              </div>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>☎</span>
                <span className={styles.infoLabel}>Số điện thoại</span>
                <span className={styles.infoVal}>0903 112 456</span>
              </div>

              <div className={styles.sideCardNote}>
                Nội dung này thay đổi theo khóa học đã chọn bên trái.
              </div>
            </div>
          )}

          {/* Thông tin liên hệ EduMentor AI */}
          <div className={styles.sideCard}>
            <h3 className={styles.sideCardTitle}>Liên hệ EduMentor AI</h3>
            <p className={styles.sideCardSub}>Dùng khi phản hồi về hệ thống</p>

            <div className={styles.infoItem}>
              <span className={styles.infoIcon}>✉</span>
              <span className={styles.infoLabel}>Email hỗ trợ</span>
              <span className={styles.infoVal}>
                <a href="mailto:support@edumentor.ai" className={styles.emailLink}>
                  support@edumentor.ai
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
