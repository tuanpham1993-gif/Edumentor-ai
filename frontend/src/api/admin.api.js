// API Quản trị dành cho Admin (F11 - Khóa học & Kỹ năng)
import client from './client.js'

export const adminApi = {
  // 1. Quản trị Khóa học
  getCourses: ({ page = 1, pageSize = 10, search = '', level = '' } = {}) => {
    const params = { page, page_size: pageSize };
    if (search && search.trim()) params.search = search.trim();
    if (level && level.trim()) params.level = level.trim();
    return client.get('/admin/courses', { params }).then((res) => res.data);
  },

  getCourseDetail: (courseId) =>
    client.get(`/admin/courses/${courseId}`).then((res) => res.data),

  createCourse: (data) =>
    client.post('/admin/courses', data).then((res) => res.data),

  updateCourse: (courseId, data) =>
    client.patch(`/admin/courses/${courseId}`, data).then((res) => res.data),

  deleteCourse: (courseId) =>
    client.delete(`/admin/courses/${courseId}`).then((res) => res.data),

  // 2. Kỹ năng
  getSkills: ({ page = 1, pageSize = 100, search = '', isActive } = {}) => {
    const params = { page, page_size: pageSize };
    if (search && search.trim()) params.search = search.trim();
    if (typeof isActive === 'boolean') params.is_active = isActive;
    return client.get('/admin/skills', { params }).then((res) => res.data);
  },

  createSkill: (name) =>
    client.post('/admin/skills', { skill: name }).then((res) => res.data),

  // Trả về { action: 'deleted' | 'deactivated', message, skill_id }
  deleteSkill: (skillId) =>
    client.delete(`/admin/skills/${skillId}`).then((res) => res.data),

  // 2b. Quan hệ Kỹ năng - Kỹ năng (/skills/skill_relation — GET công khai, ghi cần admin)
  // relation_type: 'prerequisite' | 'extension' | 'related'
  getSkillRelations: (skillId) =>
    client.get(`/skills/skill_relation/${skillId}`).then((res) => res.data),

  createSkillRelation: ({ fromSkillId, toSkillId, relationType }) =>
    client
      .post('/skills/skill_relation', {
        from_skill_id: fromSkillId,
        to_skill_id: toSkillId,
        relation_type: relationType,
      })
      .then((res) => res.data),

  updateSkillRelation: (fromSkillId, toSkillId, relationType) =>
    client
      .put(`/skills/skill_relation/${fromSkillId}/${toSkillId}`, { relation_type: relationType })
      .then((res) => res.data),

  deleteSkillRelation: (fromSkillId, toSkillId) =>
    client.delete(`/skills/skill_relation/${fromSkillId}/${toSkillId}`),

  // 3. Quan hệ Khóa học - Kỹ năng
  addCourseSkill: (courseId, skillId) =>
    client
      .post('/admin/course-skill-relations', { course_id: courseId, skill_id: skillId })
      .then((res) => res.data),

  deleteCourseSkill: (courseId, skillId) =>
    client
      .delete(`/admin/course-skill-relations/${courseId}/${skillId}`)
      .then((res) => res.data),

  // 4. Vai trò nghề nghiệp & Kỹ năng đích (AI Reference / Qdrant)
  getJobRoles: ({ activeOnly = false } = {}) =>
    client.get('/admin/job-roles', { params: { active_only: activeOnly } }).then((res) => res.data),

  getJobRole: (roleId) =>
    client.get(`/admin/job-roles/${roleId}`).then((res) => res.data),

  createJobRole: (data) =>
    client.post('/admin/job-roles', data).then((res) => res.data),

  updateJobRole: (roleId, data) =>
    client.patch(`/admin/job-roles/${roleId}`, data).then((res) => res.data),

  deleteJobRoleWithCandidates: (roleId) =>
    client.delete(`/admin/job-roles/${roleId}/with-candidates`).then((res) => res.data),

  addRoleCandidateSkill: (roleId, skillId) =>
    client
      .post(`/admin/job-roles/${roleId}/candidate-skills`, { skill_id: skillId })
      .then((res) => res.data),

  removeRoleCandidateSkill: (roleId, skillId) =>
    client
      .delete(`/admin/job-roles/${roleId}/candidate-skills/${skillId}`)
      .then((res) => res.data),
  // 4. Quản trị Lộ trình người dùng (F14)
  getUserPathsOverview: () =>
    client.get('/admin/user-paths/overview').then((res) => res.data),

  getUserPathUsers: ({ page = 1, pageSize = 20, search = '', searchBy = 'user', goal = '' } = {}) => {
    const params = { page, page_size: pageSize, search_by: searchBy };
    if (search && search.trim()) params.search = search.trim();
    if (goal && goal.trim()) params.goal = goal.trim();
    return client.get('/admin/user-paths/users', { params }).then((res) => res.data);
  },

  getUserPathsDetail: (userId) =>
    client.get(`/admin/user-paths/users/${userId}`).then((res) => res.data),

  // 5. Cấu hình Gemini AI Key (Hệ thống)
  getSystemAiKey: () =>
    client.get('/admin/system-settings/ai-key').then((res) => res.data),

  updateSystemAiKey: (apiKey) =>
    client.post('/admin/system-settings/ai-key', { api_key: apiKey }).then((res) => res.data),

  testSystemAiKey: (apiKey = '') =>
    client.post('/admin/system-settings/ai-key/test', { api_key: apiKey || undefined }).then((res) => res.data),
};
