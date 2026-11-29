import client from './client.js';

/**
 * API dành cho User & Admin về Feedback & Liên hệ
 */
export const feedbackApi = {
  // 1. User gửi phản hồi
  createFeedback: (data) =>
    client.post('/feedback', data).then((res) => res.data),

  // 2. User xem phản hồi của chính mình
  getMyFeedback: () =>
    client.get('/feedback/my').then((res) => res.data),

  // 3. Admin xem danh sách có bộ lọc
  getAdminFeedbacks: (params = {}) =>
    client.get('/admin/feedback', { params }).then((res) => res.data),

  // 4. Admin xem chi tiết 1 phản hồi
  getAdminFeedbackDetail: (id) =>
    client.get(`/admin/feedback/${id}`).then((res) => res.data),

  // 5. Admin cập nhật trạng thái / trả lời
  updateAdminFeedback: (id, data) =>
    client.patch(`/admin/feedback/${id}`, data).then((res) => res.data),

  // 6. Admin xóa phản hồi
  deleteAdminFeedback: (id) =>
    client.delete(`/admin/feedback/${id}`).then((res) => res.data),

  // 7. Admin khôi phục phản hồi
  restoreAdminFeedback: (id) =>
    client.patch(`/admin/feedback/${id}/restore`).then((res) => res.data),
};

export default feedbackApi;
