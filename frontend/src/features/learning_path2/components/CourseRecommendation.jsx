import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

import {
  getCourseDetail,
  getSkillCourses,
  getSkillCoursesFromLearnerPath,
} from '../../../api/courses.api.js';
import {
  addBookmark,
  getCourseStatus,
  getMyBookmarks,
  getMyCourses,
  joinCourse,
  removeBookmark,
} from '../../../api/courseTracking.api.js';
import { useAuth } from '../../../hooks/useAuth.js';
import { formatHours } from '../labels.js';
import styles from '../styles/CourseRecommendation.module.css';

const PAGE_SIZE = 10;

const LEVEL_MAP = {
  beginner: 'Cơ bản',
  intermediate: 'Trung cấp',
  advanced: 'Nâng cao',
};

const DURATION_UNIT_HOURS = {
  minute: 1 / 60,
  minutes: 1 / 60,
  min: 1 / 60,
  mins: 1 / 60,
  hour: 1,
  hours: 1,
  hr: 1,
  hrs: 1,
  day: 24,
  days: 24,
  week: 168,
  weeks: 168,
  wk: 168,
  wks: 168,
  month: 720,
  months: 720,
  mo: 720,
  mos: 720,
  year: 8760,
  years: 8760,
};

function hasValidSchedule(schedule) {
  if (!schedule) return false;
  const normalized = String(schedule).trim().toLowerCase();
  return Boolean(normalized) && !['none', 'null', 'n/a', 'not found'].includes(normalized);
}

function parseCourseHours(schedule) {
  if (!hasValidSchedule(schedule)) return null;
  const text = String(schedule).trim();

  const f1 = text.match(
    /^(\d+(?:\.\d+)?)\s*hours?\s+to\s+complete\s*\((\d+(?:\.\d+)?)\s*weeks?\s+at\s+(\d+(?:\.\d+)?)\s*hours?\s+a\s+week\)$/i,
  );
  if (f1) {
    const total = parseFloat(f1[1]);
    return total > 0 ? total : null;
  }

  const f2 = text.match(
    /^(\d+(?:\.\d+)?)\s*months?\s*\(at\s+(\d+(?:\.\d+)?)\s*hours?\s+a\s+week\)$/i,
  );
  if (f2) {
    const total = parseFloat(f2[1]) * 4.345 * parseFloat(f2[2]);
    return total > 0 ? total : null;
  }

  const f3 = text.match(/^(\d+(?:\.\d+)?)\s*hours?\s+to\s+complete$/i);
  if (f3) {
    const total = parseFloat(f3[1]);
    return total > 0 ? total : null;
  }

  const gen = text.match(
    /(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?|days?|weeks?|wks?|months?|mos?|years?)\b/i,
  );
  if (gen) {
    const val = parseFloat(gen[1]);
    const mult = DURATION_UNIT_HOURS[gen[2].toLowerCase()];
    if (mult && val > 0) return val * mult;
  }

  return null;
}

function compareByRatingReviewsEnrolled(a, b) {
  const hasRatingA = a.rating != null ? 1 : 0;
  const hasRatingB = b.rating != null ? 1 : 0;
  if (hasRatingA !== hasRatingB) return hasRatingB - hasRatingA;

  const ratingDiff = (Number(b.rating) || 0) - (Number(a.rating) || 0);
  if (ratingDiff !== 0) return ratingDiff;

  const reviewsDiff = (Number(b.num_reviews) || 0) - (Number(a.num_reviews) || 0);
  if (reviewsDiff !== 0) return reviewsDiff;

  const enrolledDiff = (Number(b.num_enrolled) || 0) - (Number(a.num_enrolled) || 0);
  if (enrolledDiff !== 0) return enrolledDiff;

  return (a.course_id ?? 0) - (b.course_id ?? 0);
}

const RANKING_NOTE = {
  model: 'Sắp xếp theo mức phù hợp với hồ sơ và thời gian học của bạn.',
  rating: 'Sắp xếp theo đánh giá (hồ sơ chưa có thời gian học và hạn chót).',
};

export default function CourseRecommendation({ skill, learningPathId, profileId, onCourseJoined }) {
  const skillId = skill?.skillId ?? skill?.skill_id;
  const skillName = skill?.skillName ?? skill?.skill ?? '';
  const estimatedHours = skill?.estimatedHours ?? skill?.estimated_hours ?? null;
  const hoursText = formatHours(estimatedHours);
  const hasNodeTime = hoursText !== null;

  const { status: authStatus } = useAuth();

  const [courses, setCourses] = useState([]);
  // 'model' | 'rating' when the backend ranked the list for this learner (keep its order); null otherwise.
  const [rankingMethod, setRankingMethod] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [bookmarkedIds, setBookmarkedIds] = useState(new Set());
  const [ongoingIds, setOngoingIds] = useState(new Set());
  const [completedIds, setCompletedIds] = useState(new Set());

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [trackingStatus, setTrackingStatus] = useState(null);
  const [joining, setJoining] = useState(false);
  const [joinSuccessNotice, setJoinSuccessNotice] = useState(null);
  const [bannerError, setBannerError] = useState(false);
  const [toast, setToast] = useState(null);

  // Tải danh sách khóa học gợi ý theo skillId.
  // Có profileId (lộ trình AI) → backend xếp hạng theo hồ sơ học viên (M4); lỗi → dùng danh sách chung.
  useEffect(() => {
    if (!skillId) {
      setCourses([]);
      setRankingMethod(null);
      return undefined;
    }

    let active = true;
    setPage(1);
    setLoading(true);
    setError(null);

    const loadGeneral = () =>
      getSkillCourses(skillId).then((res) => ({ res, method: null }));
    const request = profileId
      ? getSkillCoursesFromLearnerPath(skillId, profileId)
          .then((res) => ({ res, method: res?.ranking_method ?? null }))
          .catch(loadGeneral)
      : loadGeneral();

    request
      .then(({ res, method }) => {
        if (!active) return;
        const list = Array.isArray(res?.courses) ? res.courses : [];
        setCourses(list);
        setRankingMethod(method);
      })
      .catch(() => {
        if (!active) return;
        setCourses([]);
        setRankingMethod(null);
        setError('Không thể tải danh sách khóa học gợi ý.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [skillId, learningPathId, profileId]);

  // Tải trạng thái bookmark / đang học / đã hoàn thành của học viên
  const fetchUserTracking = useCallback(async () => {
    if (authStatus === 'guest') {
      setBookmarkedIds(new Set());
      setOngoingIds(new Set());
      setCompletedIds(new Set());
      return;
    }

    try {
      const [bookmarksRes, ongoingRes, completedRes] = await Promise.allSettled([
        getMyBookmarks(1, 50),
        getMyCourses({ status: 'ongoing', page_size: 50 }),
        getMyCourses({ status: 'completed', page_size: 50 }),
      ]);

      if (bookmarksRes.status === 'fulfilled' && bookmarksRes.value?.items) {
        setBookmarkedIds(new Set(bookmarksRes.value.items.map((item) => item.course_id)));
      }
      if (ongoingRes.status === 'fulfilled' && ongoingRes.value?.items) {
        setOngoingIds(new Set(ongoingRes.value.items.map((item) => item.course_id)));
      }
      if (completedRes.status === 'fulfilled' && completedRes.value?.items) {
        setCompletedIds(new Set(completedRes.value.items.map((item) => item.course_id)));
      }
    } catch {
      // Bỏ qua nếu chưa đăng nhập hoặc lỗi mạng
    }
  }, [authStatus]);

  useEffect(() => {
    fetchUserTracking();
  }, [fetchUserTracking]);

  // Tự ẩn toast sau 4 giây
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  // Tải chi tiết khóa học (GET /api/courses/{course_id}) & trạng thái khi mở popup
  useEffect(() => {
    if (!selectedCourse?.course_id) return undefined;

    let active = true;
    const courseId = selectedCourse.course_id;
    setDetail(selectedCourse);
    setDetailLoading(true);
    setBannerError(false);
    setJoinSuccessNotice(null);

    if (ongoingIds.has(courseId)) setTrackingStatus('ongoing');
    else if (completedIds.has(courseId)) setTrackingStatus('completed');
    else setTrackingStatus(null);

    getCourseDetail(courseId)
      .then((data) => {
        if (active && data) setDetail(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDetailLoading(false);
      });

    if (authStatus !== 'guest') {
      getCourseStatus(courseId)
        .then((st) => {
          if (active && st) setTrackingStatus(st.status);
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [selectedCourse, authStatus, ongoingIds, completedIds]);

  // Khóa cuộn nền & hỗ trợ phím Escape khi mở modal
  useEffect(() => {
    if (!selectedCourse) return undefined;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedCourse(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [selectedCourse]);

  async function handleToggleBookmark(courseId) {
    const target = detail?.course_id === courseId ? detail : selectedCourse;
    const courseTitle = target?.title || '';
    const isCurrentlySaved = bookmarkedIds.has(courseId);

    if (ongoingIds.has(courseId)) {
      setToast({
        id: Date.now(),
        type: 'info',
        message: 'Khóa học này bạn đang học trong mục Khóa học của tôi rồi!',
        courseTitle,
      });
      return;
    }

    if (completedIds.has(courseId)) {
      setToast({
        id: Date.now(),
        type: 'info',
        message: 'Khóa học này bạn đã hoàn thành rồi!',
        courseTitle,
      });
      return;
    }

    setBookmarkedIds((prev) => {
      const next = new Set(prev);
      if (isCurrentlySaved) next.delete(courseId);
      else next.add(courseId);
      return next;
    });

    setToast({
      id: Date.now(),
      type: isCurrentlySaved ? 'info' : 'success',
      message: isCurrentlySaved
        ? 'Đã xóa khóa học khỏi mục đã lưu.'
        : 'Đã lưu khóa học vào mục Khóa học của tôi!',
      courseTitle,
    });

    try {
      if (isCurrentlySaved) {
        await removeBookmark(courseId);
      } else {
        await addBookmark(courseId);
      }
    } catch (err) {
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        if (isCurrentlySaved) next.add(courseId);
        else next.delete(courseId);
        return next;
      });

      const statusCode = err?.response?.status;
      const errDetail = err?.response?.data?.detail || '';

      if (statusCode === 409 || errDetail.includes('đang học') || errDetail.includes('ongoing')) {
        setOngoingIds((prev) => new Set(prev).add(courseId));
        setTrackingStatus('ongoing');
        setToast({
          id: Date.now(),
          type: 'info',
          message: 'Khóa học này bạn đang học trong mục Khóa học của tôi rồi.',
          courseTitle,
        });
      } else if (statusCode === 401) {
        setToast({
          id: Date.now(),
          type: 'warning',
          message: 'Vui lòng đăng nhập để lưu khóa học!',
        });
      } else {
        setToast({
          id: Date.now(),
          type: 'error',
          message: 'Không thể cập nhật trạng thái lưu. Vui lòng thử lại!',
        });
      }
    }
  }

  async function handleJoinCourse() {
    if (!selectedCourse || joining) return;
    setJoining(true);
    setJoinSuccessNotice(null);
    const courseId = selectedCourse.course_id;
    try {
      const res = await joinCourse(courseId);
      setTrackingStatus('ongoing');
      setOngoingIds((prev) => new Set(prev).add(courseId));
      setBookmarkedIds((prev) => {
        const next = new Set(prev);
        next.delete(courseId);
        return next;
      });
      setJoinSuccessNotice('Đã thêm vào mục Khóa học của tôi (Đang học)!');
      onCourseJoined?.(courseId);

      const targetUrl = res?.url || detail?.url;
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
    } catch {
      if (detail?.url) {
        window.open(detail.url, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setJoining(false);
    }
  }

  const displayedCourses = useMemo(() => {
    // Backend already ranked the list for this learner: keep its order (no client filter / sort).
    if (rankingMethod) return courses;

    const withHours = courses.map((course) => ({
      course,
      hours: parseCourseHours(course.schedule),
    }));

    if (hasNodeTime) {
      return withHours
        .filter((item) => item.hours !== null)
        .sort((a, b) => {
          const durationDiff = a.hours - b.hours;
          if (durationDiff !== 0) return durationDiff;
          return compareByRatingReviewsEnrolled(a.course, b.course);
        })
        .map((item) => item.course);
    }

    return withHours
        .sort((a, b) => compareByRatingReviewsEnrolled(a.course, b.course))
        .map((item) => item.course);
    }, [courses, hasNodeTime, rankingMethod]);

  if (!skill) return null;

  const totalPages = Math.max(1, Math.ceil(displayedCourses.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedCourses = displayedCourses.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const modalTitle = detail?.title || selectedCourse?.title;
  const modalOrg = detail?.organization || selectedCourse?.organization || 'Chưa cập nhật đơn vị';
  const modalLevel = LEVEL_MAP[detail?.level?.toLowerCase()] || detail?.level || 'Chưa phân cấp';
  const hasModalRating = detail?.rating != null;
  const modalRatingText = hasModalRating ? `★ ${Number(detail.rating).toFixed(1)}` : 'Chưa có đánh giá';
  const hasModalReviews = detail?.num_reviews != null && detail.num_reviews > 0;
  const modalReviewsText = hasModalReviews
    ? `${Number(detail.num_reviews).toLocaleString('vi-VN')} đánh giá`
    : 'Chưa có đánh giá';
  const hasModalEnrolled = detail?.num_enrolled != null && detail.num_enrolled > 0;
  const modalEnrolledText = hasModalEnrolled
    ? `${Number(detail.num_enrolled).toLocaleString('vi-VN')} học viên`
    : 'Chưa có học viên';
  const modalInstructor = detail?.instructor || 'Chưa cập nhật';
  const modalModules = detail?.modules || 'Chưa cập nhật số chương';
  const modalSchedule = hasValidSchedule(detail?.schedule) ? detail.schedule : 'Chưa cập nhật thời lượng';
  const modalImage = detail?.image || selectedCourse?.image;
  const isModalBookmarked = selectedCourse ? bookmarkedIds.has(selectedCourse.course_id) : false;

  return (
    <section className={styles.recommendationContainer}>
      <header className={styles.recommendationHeader}>
        <span className={styles.recommendationSectionLabel}>KHÓA HỌC GỢI Ý</span>
        <div className={styles.recommendationTitleRow}>
          <h2>{skillName}</h2>
          {hasNodeTime && (
            <span className={styles.recommendationEstimateBadge}>
              Estimate time complete: {hoursText} hours
            </span>
          )}
        </div>
        <p>
          {loading
            ? 'Đang tải khóa học liên quan...'
            : `${displayedCourses.length} khóa học liên quan đến kỹ năng này.`}
          {!loading && rankingMethod && ` ${RANKING_NOTE[rankingMethod]}`}
        </p>
      </header>

      <div className={styles.recommendationContent}>
        {loading ? (
          <div className={styles.recommendationEmptyCourses}>
            <span className={styles.recommendationEmptyIcon}>⋯</span>
            <h3>Đang tải khóa học</h3>
            <p>Hệ thống đang lấy danh sách khóa học phù hợp nhất cho {skillName}.</p>
          </div>
        ) : error ? (
          <div className={styles.recommendationEmptyCourses}>
            <span className={styles.recommendationEmptyIcon}>!</span>
            <h3>Không tải được khóa học</h3>
            <p>{error}</p>
          </div>
        ) : displayedCourses.length === 0 ? (
          <div className={styles.recommendationEmptyCourses}>
            <span className={styles.recommendationEmptyIcon}>▤</span>
            <h3>Chưa có khóa học</h3>
            <p>Chưa có khóa học nào gắn với kỹ năng {skillName}.</p>
          </div>
        ) : (
          <>
            <div className={styles.recommendationList}>
              {paginatedCourses.map((course) => {
                const levelLabel = LEVEL_MAP[course.level?.toLowerCase()] || course.level;
                const showSchedule = hasValidSchedule(course.schedule);
                return (
                  <article key={course.course_id} className={styles.recommendationCard}>
                    <div className={styles.recommendationCardTop}>
                      <span className={styles.recommendationOrg} title={course.organization || ''}>
                        {course.organization || 'Khóa học trực tuyến'}
                      </span>
                      {levelLabel && (
                        <span className={styles.recommendationLevelChip}>{levelLabel}</span>
                      )}
                    </div>

                    <h5 className={styles.recommendationCardTitle} title={course.title}>
                      {course.title}
                    </h5>

                    <div className={styles.recommendationCardFooter}>
                      <div className={styles.recommendationCardMetaWrap}>
                        <div className={styles.recommendationCardMeta}>
                          <span className={styles.recommendationRating}>
                            {course.rating != null ? `★ ${Number(course.rating).toFixed(1)}` : '★ —'}
                          </span>
                          <span>
                            {course.num_reviews != null
                              ? `${Number(course.num_reviews).toLocaleString('vi-VN')} đánh giá`
                              : '0 đánh giá'}
                          </span>
                        </div>
                        {showSchedule && (
                          <p className={styles.recommendationSchedule} title={course.schedule}>
                            ⏱ {course.schedule}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        className={styles.recommendationDetailBtn}
                        onClick={() => setSelectedCourse(course)}
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {totalPages > 1 && (
              <nav className={styles.recommendationPagination} aria-label="Phân trang khóa học">
                <button
                  type="button"
                  className={styles.recommendationPageBtn}
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Trang trước"
                >
                  ←
                </button>
                <span className={styles.recommendationPageInfo}>
                  Trang {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  className={styles.recommendationPageBtn}
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Trang sau"
                >
                  →
                </button>
              </nav>
            )}
          </>
        )}
      </div>

      {selectedCourse &&
        createPortal(
          <div
            className={styles.recommendationModalBackdrop}
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedCourse(null);
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="recommendation-course-detail-title"
          >
            <div className={styles.recommendationModal}>
              <div className={styles.recommendationModalHeader}>
                <div className={styles.recommendationModalHeaderLeft}>
                  <span className={styles.recommendationModalPlatformPill}>{modalOrg}</span>
                  <h2
                    id="recommendation-course-detail-title"
                    className={styles.recommendationModalTitle}
                  >
                    {modalTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  className={styles.recommendationModalCloseBtn}
                  onClick={() => setSelectedCourse(null)}
                  aria-label="Đóng hộp thoại"
                >
                  ×
                </button>
              </div>

              <div className={styles.recommendationModalContent}>
                {modalImage && !bannerError && (
                  <div className={styles.recommendationModalBannerWrap}>
                    <img
                      src={modalImage}
                      alt={modalTitle}
                      className={styles.recommendationModalBannerImg}
                      onError={() => setBannerError(true)}
                    />
                  </div>
                )}

                <div className={styles.recommendationModalBadgesRow}>
                  <span className={styles.recommendationModalLevelBadge}>{modalLevel}</span>
                  <span
                    className={
                      hasModalRating
                        ? styles.recommendationModalRatingBadge
                        : styles.recommendationModalRatingBadgeEmpty
                    }
                  >
                    {modalRatingText}
                  </span>
                  <span className={styles.recommendationModalMetaBadge}>{modalReviewsText}</span>
                  <span className={styles.recommendationModalMetaBadge}>{modalEnrolledText}</span>
                  {trackingStatus === 'ongoing' && (
                    <span className={styles.recommendationModalOngoingBadge}>✓ Đang học</span>
                  )}
                </div>

                <div className={styles.recommendationModalMetaGrid}>
                  <div className={styles.recommendationModalMetaItem}>
                    <span className={styles.recommendationModalMetaLabel}>Giảng viên</span>
                    <span className={styles.recommendationModalMetaValue}>{modalInstructor}</span>
                  </div>
                  <div className={styles.recommendationModalMetaItem}>
                    <span className={styles.recommendationModalMetaLabel}>Đơn vị cung cấp</span>
                    <span className={styles.recommendationModalMetaValue}>{modalOrg}</span>
                  </div>
                  <div className={styles.recommendationModalMetaItem}>
                    <span className={styles.recommendationModalMetaLabel}>Số chương / Modules</span>
                    <span className={styles.recommendationModalMetaValue}>{modalModules}</span>
                  </div>
                  <div className={styles.recommendationModalMetaItem}>
                    <span className={styles.recommendationModalMetaLabel}>Thời lượng / Lịch học</span>
                    <span className={styles.recommendationModalMetaValue}>{modalSchedule}</span>
                  </div>
                </div>

                <div className={styles.recommendationModalSection}>
                  <h3 className={styles.recommendationModalSectionTitle}>Giới thiệu nội dung</h3>
                  <div className={styles.recommendationModalDescScroll}>
                    <p className={styles.recommendationModalDescription}>
                      {detailLoading && !detail?.description
                        ? 'Đang tải mô tả khóa học...'
                        : detail?.description ||
                          'Khóa học này hiện chưa có mô tả chi tiết từ nhà cung cấp.'}
                    </p>
                  </div>
                </div>

                {detail?.skills_info && detail.skills_info.length > 0 && (
                  <div className={styles.recommendationModalSkillsSection}>
                    <h3 className={styles.recommendationModalSectionTitle}>Kỹ năng đào tạo</h3>
                    <div className={styles.recommendationModalSkillsList}>
                      {detail.skills_info.map((s) => (
                        <span key={s.skill_id} className={styles.recommendationModalSkillChip}>
                          {s.skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {joinSuccessNotice && (
                  <div className={styles.recommendationModalJoinNotice} role="status">
                    ✓ {joinSuccessNotice}
                  </div>
                )}
              </div>

              <div className={styles.recommendationModalFooter}>
                {trackingStatus === 'ongoing' ? (
                  <span className={styles.recommendationModalOngoingIndicator}>
                    ✓ Đang học trong Khóa học của tôi
                  </span>
                ) : trackingStatus === 'completed' ? (
                  <span className={styles.recommendationModalCompletedIndicator}>
                    ✓ Khóa học đã hoàn thành
                  </span>
                ) : (
                  <button
                    type="button"
                    className={`${styles.recommendationModalBookmarkBtn} ${
                      isModalBookmarked ? styles.recommendationModalBookmarkBtnSaved : ''
                    }`}
                    onClick={() => handleToggleBookmark(selectedCourse.course_id)}
                  >
                    {isModalBookmarked ? '✓ Đã lưu vào mục học sau' : '+ Lưu vào mục học sau'}
                  </button>
                )}

                <button
                  type="button"
                  className={styles.recommendationModalJoinBtn}
                  disabled={joining}
                  onClick={handleJoinCourse}
                >
                  {joining
                    ? 'Đang kết nối...'
                    : trackingStatus === 'ongoing'
                      ? 'Tiếp tục học trên nền tảng gốc ↗'
                      : 'Học trên nền tảng gốc ↗'}
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {toast &&
        createPortal(
          <div className={styles.recommendationToast} role="status" aria-live="polite">
            <div className={styles.recommendationToastBody}>
              <p className={styles.recommendationToastMsg}>{toast.message}</p>
              {toast.courseTitle && (
                <p className={styles.recommendationToastSub}>{toast.courseTitle}</p>
              )}
            </div>
            <button
              type="button"
              className={styles.recommendationToastClose}
              onClick={() => setToast(null)}
              aria-label="Đóng thông báo"
            >
              ×
            </button>
          </div>,
          document.body
        )}
    </section>
  );
}