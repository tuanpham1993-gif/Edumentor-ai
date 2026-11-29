// API ôn tập — module 09 (Tuấn · GĐ4, 09/11/2026). client.js tự gắn token + tự refresh.
// Backend: backend/app/routers/v1/endpoints/review.py
import client from './client.js';

// GET /courses/{id}/review → { course_title, skills, structure, pass_score, can_start, blocked,
//                               in_progress_attempt_id, unfinished_attempts, attempts }
// blocked.code = too_many_unfinished → unfinished_attempts liệt kê các bài dở để Tiếp tục / Bỏ bớt (19/11)
export async function getReviewInfo(courseId) {
  const response = await client.get(`/courses/${courseId}/review`);
  return response.data;
}

// POST /courses/{id}/review-attempts → đề (AttemptOut). Đang có lượt dở → trả lượt đó, resumed=true.
export async function startReview(courseId) {
  const response = await client.post(`/courses/${courseId}/review-attempts`);
  return response.data;
}

// G2 (22/11) — ôn theo KỸ NĂNG (mở từ node lộ trình, không cần tham gia khóa).
// GET /skills/{id}/review → { skill, structure, pass_score, can_start, blocked, in_progress_attempt_id, attempts }
export async function getSkillReviewInfo(skillId) {
  const response = await client.get(`/skills/${skillId}/review`);
  return response.data;
}

// POST /skills/{id}/review-attempts?path= → đề (AttemptOut, course_id = null, skill_id, skill_name, path_id).
// G3d (25/11): kỹ năng thiếu câu → 202 { generation: { job_id, status, step, steps, saved, error } } — AI đang soạn đề
// ở nền; trang hỏi tiến độ bằng getSkillGeneration rồi gọi lại hàm này khi status = 'done'.
export async function startSkillReview(skillId, pathId) {
  const params = pathId ? { path: pathId } : undefined;
  const response = await client.post(`/skills/${skillId}/review-attempts`, null, { params });
  return response.data;
}

// GET /skills/{id}/generation → { job_id, status: queued|running|done|failed, step 1..4, steps, saved, error } (G3d)
// 25/11: gửi job_id của việc đang chờ — việc soạn đề xong tự tạo việc bổ sung, không có job_id sẽ theo nhầm việc đó.
export async function getSkillGeneration(skillId, jobId) {
  const params = jobId ? { job_id: jobId } : undefined;
  const response = await client.get(`/skills/${skillId}/generation`, { params });
  return response.data;
}

// GET /review-attempts/{id} → đề + câu trả lời đã lưu (KHÔNG có đáp án)
export async function getAttempt(attemptId) {
  const response = await client.get(`/review-attempts/${attemptId}`);
  return response.data;
}

// PATCH /review-attempts/{id}/answers
//   answers: [{ position, selected_index }] (trắc nghiệm, null = bỏ chọn) | [{ position, text_answer }] (tự luận)
export async function saveAnswers(attemptId, answers) {
  const response = await client.patch(`/review-attempts/${attemptId}/answers`, { answers });
  return response.data;
}

// DELETE /review-attempts/{id} → 204. Bỏ bài làm dở: xóa hẳn, không điểm, không vào lịch sử (19/11).
export async function abandonAttempt(attemptId) {
  await client.delete(`/review-attempts/${attemptId}`);
}

// POST /review-attempts/{id}/submit → kết quả chi tiết (AttemptResultOut).
// 429 = vừa nộp chưa đủ 2 phút (chặn công cụ nộp tự động) — detail là câu báo sẵn cho người dùng.
export async function submitAttempt(attemptId) {
  const response = await client.post(`/review-attempts/${attemptId}/submit`);
  return response.data;
}

// GET /me/review/skills?skill_ids=1,2,3 → { items: [{ skill_id, courses: [{ course_id, course_title, enrollment,
//   in_progress_attempt_id, last_attempt }] }] }. Ôn tập trên đồ thị lộ trình (20/11): khóa đã tham gia, ôn được.
export async function getSkillReviews(skillIds) {
  const response = await client.get('/me/review/skills', { params: { skill_ids: skillIds.join(',') } });
  return response.data;
}

// GET /me/review-history?course_id=&skill_id=&passed=&page=&size= → { items, total, page, size, courses, skills }
// courses / skills = [{ id, name }] người học đã nộp bài (cho ô lọc).
export async function getHistory({ courseId, skillId, passed, page = 1, size = 10 } = {}) {
  const params = { page, size };
  if (courseId) params.course_id = courseId;
  if (skillId) params.skill_id = skillId;
  if (passed !== undefined && passed !== null) params.passed = passed;
  const response = await client.get('/me/review-history', { params });
  return response.data;
}

// GET /me/review-history/{id} → kết quả chi tiết của lượt đã nộp (đáp án đúng, giải thích, điểm từng ý)
export async function getResult(attemptId) {
  const response = await client.get(`/me/review-history/${attemptId}`);
  return response.data;
}
