import React, { useState, useEffect, useRef } from 'react';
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
  
  // Trạng thái tìm kiếm và chọn khóa học
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courseSearchText, setCourseSearchText] = useState('');
  const [isCourseDropdownOpen, setIsCourseDropdownOpen] = useState(false);
  const [isSearchingCourses, setIsSearchingCourses] = useState(false);

  // Trạng thái tìm kiếm và chọn kỹ năng
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [skillSearchText, setSkillSearchText] = useState('');
  const [isSkillDropdownOpen, setIsSkillDropdownOpen] = useState(false);
  const [isSearchingSkills, setIsSearchingSkills] = useState(false);

  const [feedbackType, setFeedbackType] = useState(FEEDBACK_OPTIONS.course[0]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState(null); // { type: 'success' | 'error', text: '' }

  const courseDropdownRef = useRef(null);
  const skillDropdownRef = useRef(null);

  // 1. Tải và tìm kiếm khóa học từ CSDL (debounce 250ms)
  useEffect(() => {
    let isMounted = true;
    setIsSearchingCourses(true);

    const timer = setTimeout(() => {
      const params = { page: 1, page_size: 20 };
      if (courseSearchText.trim()) {
        params.search = courseSearchText.trim();
      }

      getCourses(params)
        .then((res) => {
          if (!isMounted) return;
          const list = res.data || res.items || [];
          setCourses(list);
          if (list.length > 0 && !selectedCourse && !courseSearchText.trim()) {
            setSelectedCourse(list[0]);
          }
        })
        .catch((err) => {
          if (!isMounted) return;
          console.error('Lỗi tải danh mục khóa học:', err);
        })
        .finally(() => {
          if (isMounted) setIsSearchingCourses(false);
        });
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [courseSearchText]);

  // 2. Tải và tìm kiếm kỹ năng từ CSDL (debounce 250ms, giới hạn limit <= 50 theo validator FastAPI)
  useEffect(() => {
    let isMounted = true;
    setIsSearchingSkills(true);

    const timer = setTimeout(() => {
      const params = { limit: 30 };
      if (skillSearchText.trim()) {
        params.keyword = skillSearchText.trim();
      }

      getSkills(params)
        .then((res) => {
          if (!isMounted) return;
          const raw = res.data;
          const list = Array.isArray(raw) ? raw : (raw?.data || raw?.items || []);
          setSkills(list);
          if (list.length > 0 && !selectedSkill && !skillSearchText.trim()) {
            setSelectedSkill(list[0]);
          }
        })
        .catch((err) => {
          if (!isMounted) return;
          console.error('Lỗi tải danh mục kỹ năng:', err);
        })
        .finally(() => {
          if (isMounted) setIsSearchingSkills(false);
        });
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [skillSearchText]);

  // Đóng dropdown khi click bên ngoài
  useEffect(() => {
    function handleClickOutside(event) {
      if (courseDropdownRef.current && !courseDropdownRef.current.contains(event.target)) {
        setIsCourseDropdownOpen(false);
      }
      if (skillDropdownRef.current && !skillDropdownRef.current.contains(event.target)) {
        setIsSkillDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

  // Xử lý chọn ảnh đính kèm có BẮT LỖI ĐỊNH DẠNG PNG/JPG & TÊN ẢNH
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validExtensions = ['png', 'jpg', 'jpeg'];
    const fileName = file.name || '';
    const fileExt = fileName.split('.').pop()?.toLowerCase();

    // 1. Kiểm tra phần mở rộng file
    if (!validExtensions.includes(fileExt)) {
      setAlert({
        type: 'error',
        text: `Định dạng tệp "${fileName}" không hợp lệ. Vui lòng chỉ tải lên ảnh có định dạng PNG hoặc JPG/JPEG.`,
      });
      e.target.value = '';
      return;
    }

    // 2. Kiểm tra MIME type
    if (file.type && !['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
      setAlert({
        type: 'error',
        text: 'Tệp tải lên không phải là ảnh PNG hoặc JPG hợp lệ.',
      });
      e.target.value = '';
      return;
    }

    // 3. Kiểm tra kích thước (tối đa 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setAlert({
        type: 'error',
        text: `Ảnh "${fileName}" vượt quá dung lượng cho phép (tối đa 2MB).`,
      });
      e.target.value = '';
      return;
    }

    setAlert(null);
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

    if (targetType === 'course' && !selectedCourse) {
      setAlert({ type: 'error', text: 'Vui lòng tìm và chọn khóa học từ danh sách có sẵn.' });
      return;
    }

    if (targetType === 'skill' && !selectedSkill) {
      setAlert({ type: 'error', text: 'Vui lòng tìm và chọn kỹ năng từ danh sách có sẵn.' });
      return;
    }

    const payload = {
      target_type: targetType,
      feedback_type: targetType !== 'other' ? feedbackType : null,
      title: title.trim() || null,
      content: content.trim(),
      image_url: imageUrl || null,
      course_id: targetType === 'course' ? Number(selectedCourse.course_id) : null,
      skill_id: targetType === 'skill' ? Number(selectedSkill.skill_id) : null,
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

            {/* 2A. Tìm kiếm và chọn khóa học (Search box thay vì Combobox tĩnh) */}
            {targetType === 'course' && (
              <div className={styles.formGroup} ref={courseDropdownRef}>
                <label className={styles.fieldLabel}>
                  Tìm và chọn khóa học <span style={{ color: '#f59e0b' }}>*</span>
                </label>

                {selectedCourse && (
                  <div className={styles.selectedBadgeCard}>
                    <div className={styles.selectedBadgeText}>
                      <span>✓ Đã chọn:</span>
                      <span>{selectedCourse.title}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.clearSelectBtn}
                      onClick={() => setSelectedCourse(null)}
                    >
                      Đổi khóa khác
                    </button>
                  </div>
                )}

                <div className={styles.searchSelectBox}>
                  <input
                    type="text"
                    className={styles.textInput}
                    placeholder="Nhập tên khóa học để tìm kiếm (vd: Python, SQL, Machine Learning...)"
                    value={courseSearchText}
                    onFocus={() => setIsCourseDropdownOpen(true)}
                    onChange={(e) => {
                      setCourseSearchText(e.target.value);
                      setIsCourseDropdownOpen(true);
                    }}
                  />

                  {isCourseDropdownOpen && (
                    <div className={styles.searchDropdownList}>
                      {isSearchingCourses ? (
                        <div className={styles.searchDropdownLoading}>
                          Đang tìm kiếm khóa học trong hệ thống...
                        </div>
                      ) : courses.length === 0 ? (
                        <div className={styles.searchDropdownEmpty}>
                          {courseSearchText.trim()
                            ? `Không tìm thấy khóa học phù hợp với "${courseSearchText}"`
                            : 'Không có dữ liệu khóa học'}
                        </div>
                      ) : (
                        courses.map((c) => (
                          <div
                            key={c.course_id}
                            className={styles.searchDropdownItem}
                            onClick={() => {
                              setSelectedCourse(c);
                              setIsCourseDropdownOpen(false);
                              setCourseSearchText('');
                            }}
                          >
                            <strong>{c.title}</strong>
                            {(c.organization || c.instructor) && (
                              <span style={{ fontSize: '12px', color: '#9ca3af', marginLeft: '8px' }}>
                                ({c.organization || ''}{c.organization && c.instructor ? ' · ' : ''}{c.instructor || ''})
                              </span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2B. Tìm kiếm và chọn kỹ năng (Search box thay vì Combobox tĩnh) */}
            {targetType === 'skill' && (
              <div className={styles.formGroup} ref={skillDropdownRef}>
                <label className={styles.fieldLabel}>
                  Tìm và chọn kỹ năng <span style={{ color: '#f59e0b' }}>*</span>
                </label>

                {selectedSkill && (
                  <div className={styles.selectedBadgeCard}>
                    <div className={styles.selectedBadgeText}>
                      <span>✓ Đã chọn:</span>
                      <span>{selectedSkill.skill}</span>
                    </div>
                    <button
                      type="button"
                      className={styles.clearSelectBtn}
                      onClick={() => setSelectedSkill(null)}
                    >
                      Đổi kỹ năng khác
                    </button>
                  </div>
                )}

                <div className={styles.searchSelectBox}>
                  <input
                    type="text"
                    className={styles.textInput}
                    placeholder="Nhập tên kỹ năng để tìm kiếm (vd: Python, React, Pandas, Git...)"
                    value={skillSearchText}
                    onFocus={() => setIsSkillDropdownOpen(true)}
                    onChange={(e) => {
                      setSkillSearchText(e.target.value);
                      setIsSkillDropdownOpen(true);
                    }}
                  />

                  {isSkillDropdownOpen && (
                    <div className={styles.searchDropdownList}>
                      {isSearchingSkills ? (
                        <div className={styles.searchDropdownLoading}>
                          Đang tìm kiếm kỹ năng trong hệ thống...
                        </div>
                      ) : skills.length === 0 ? (
                        <div className={styles.searchDropdownEmpty}>
                          {skillSearchText.trim()
                            ? `Không tìm thấy kỹ năng phù hợp với "${skillSearchText}"`
                            : 'Không có dữ liệu kỹ năng'}
                        </div>
                      ) : (
                        skills.map((s) => (
                          <div
                            key={s.skill_id}
                            className={styles.searchDropdownItem}
                            onClick={() => {
                              setSelectedSkill(s);
                              setIsSkillDropdownOpen(false);
                              setSkillSearchText('');
                            }}
                          >
                            {s.skill}
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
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

            {/* 6. Đính kèm ảnh minh chứng (PNG/JPG) */}
            <div className={styles.imageUploadSection}>
              <label className={styles.fieldLabel}>Ảnh minh chứng (chỉ chấp nhận PNG, JPG, JPEG - tối đa 2MB)</label>
              <div className={styles.fileInputWrapper}>
                <label className={styles.uploadBtn}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
                    <circle cx="9" cy="9" r="2" />
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
                  </svg>
                  Đính kèm ảnh PNG/JPG
                  <input
                    type="file"
                    accept=".png, .jpg, .jpeg, image/png, image/jpeg"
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
              <p className={styles.sideCardSub}>Khóa học: {selectedCourse?.title || 'Đang chọn...'}</p>

              <div className={styles.infoItem}>
                <span className={styles.infoIcon}>👤</span>
                <span className={styles.infoLabel}>Người đăng / giảng viên</span>
                <span className={styles.infoVal}>{selectedCourse?.instructor || 'TS. Lê Minh Quân'}</span>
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
