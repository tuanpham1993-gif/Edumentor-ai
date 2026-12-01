// Trang Quản trị Vai trò nghề nghiệp & Kỹ năng đích (/admin/base-paths)
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { adminApi } from '../../../api/admin.api.js';
import Pagination from '../../common/components/Pagination.jsx';
import styles from '../styles/AdminJobRoleCandidate.module.css';

const SKILL_PAGE_SIZE = 50;
const ROLE_PAGE_SIZE = 20;

/**
 * Bộ chọn kỹ năng tải 50 kỹ năng mỗi lần kèm tìm kiếm và nút "Show more".
 * Tham khảo cơ chế phân trang 50 mục + tìm kiếm từ AddNodeModal.jsx.
 */
function SkillCandidatePicker({ selectedSkillIds, onToggleSkill, selectedSkillsMap }) {
  const [skills, setSkills] = useState([]);
  const [page, setPage] = useState(1);
  const [totalSkills, setTotalSkills] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [remoteResults, setRemoteResults] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchingRemote, setSearchingRemote] = useState(false);
  const [pickerError, setPickerError] = useState('');

  // Tải 50 kỹ năng đầu tiên
  useEffect(() => {
    let active = true;
    setLoadingInitial(true);
    setPickerError('');

    adminApi
      .getSkills({ page: 1, pageSize: SKILL_PAGE_SIZE, isActive: true })
      .then((res) => {
        if (!active) return;
        setSkills(res?.items || []);
        setTotalSkills(res?.total || 0);
        setPage(1);
      })
      .catch(() => {
        if (active) setPickerError('Không tải được danh sách kỹ năng.');
      })
      .finally(() => {
        if (active) setLoadingInitial(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Tìm kiếm cục bộ trước
  const localMatches = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return skills.filter((s) => s.skill.toLowerCase().includes(q));
  }, [skills, searchText]);

  // Nếu không có kết quả cục bộ thì gọi API tìm kiếm
  useEffect(() => {
    const q = searchText.trim();
    if (!q || localMatches.length > 0) {
      setRemoteResults([]);
      setSearchingRemote(false);
      return undefined;
    }

    let active = true;
    const timer = setTimeout(() => {
      setSearchingRemote(true);
      adminApi
        .getSkills({ page: 1, pageSize: SKILL_PAGE_SIZE, search: q, isActive: true })
        .then((res) => {
          if (active) setRemoteResults(res?.items || []);
        })
        .catch(() => {
          if (active) setRemoteResults([]);
        })
        .finally(() => {
          if (active) setSearchingRemote(false);
        });
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searchText, localMatches.length]);

  async function handleShowMore() {
    if (loadingMore || skills.length >= totalSkills) return;
    setLoadingMore(true);
    setPickerError('');
    const nextPage = page + 1;
    try {
      const res = await adminApi.getSkills({
        page: nextPage,
        pageSize: SKILL_PAGE_SIZE,
        isActive: true,
      });
      const nextItems = res?.items || [];
      setSkills((prev) => {
        const seen = new Set(prev.map((item) => item.skill_id));
        return [...prev, ...nextItems.filter((item) => !seen.has(item.skill_id))];
      });
      setTotalSkills(res?.total ?? totalSkills);
      setPage(nextPage);
    } catch {
      setPickerError('Không tải thêm được kỹ năng.');
    } finally {
      setLoadingMore(false);
    }
  }

  const displayedSkills = searchText.trim()
    ? localMatches.length > 0
      ? localMatches
      : remoteResults
    : skills;

  const canShowMore = !searchText.trim() && skills.length < totalSkills;

  return (
    <div>
      {selectedSkillIds.length > 0 && (
        <div className={styles.chips} style={{ marginBottom: '10px' }}>
          {selectedSkillIds.map((id) => {
            const label = selectedSkillsMap.get(id) || `#${id}`;
            return (
              <span key={id} className={styles.skillChip}>
                {label}
                <button
                  type="button"
                  className={styles.chipRemove}
                  onClick={() => onToggleSkill({ skill_id: id, skill: label })}
                  aria-label={`Bỏ chọn ${label}`}
                >
                  ✕
                </button>
              </span>
            );
          })}
        </div>
      )}

      <div className={styles.skillPickerBox}>
        <div className={styles.skillSearchWrap}>
          <svg
            aria-hidden="true"
            width="15"
            height="15"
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
            type="text"
            className={styles.skillSearchInput}
            placeholder="Tìm kỹ năng để thêm vào skill candidate..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          {searchText && (
            <button
              type="button"
              className={styles.clearSearchBtn}
              onClick={() => setSearchText('')}
              aria-label="Xóa tìm kiếm kỹ năng"
            >
              ✕
            </button>
          )}
        </div>

        <div className={styles.skillOptionList}>
          {loadingInitial ? (
            <div className={styles.skillOptionStatus}>Đang tải danh sách kỹ năng...</div>
          ) : pickerError ? (
            <div className={styles.skillOptionStatus}>{pickerError}</div>
          ) : searchingRemote ? (
            <div className={styles.skillOptionStatus}>Đang tìm kiếm kỹ năng...</div>
          ) : displayedSkills.length === 0 ? (
            <div className={styles.skillOptionStatus}>Không tìm thấy kỹ năng phù hợp.</div>
          ) : (
            displayedSkills.map((skill) => {
              const isSelected = selectedSkillIds.includes(skill.skill_id);
              return (
                <button
                  key={skill.skill_id}
                  type="button"
                  className={`${styles.skillOptionItem} ${
                    isSelected ? styles.skillOptionActive : ''
                  }`}
                  onClick={() => onToggleSkill(skill)}
                >
                  <span>{skill.skill}</span>
                  <span>{isSelected ? '✓ Đã chọn' : '+ Chọn'}</span>
                </button>
              );
            })
          )}
        </div>

        {canShowMore && (
          <button
            type="button"
            className={styles.showMoreBtn}
            onClick={handleShowMore}
            disabled={loadingMore}
          >
            {loadingMore
              ? 'Đang tải thêm...'
              : `Show more (${skills.length}/${totalSkills})`}
          </button>
        )}
      </div>
    </div>
  );
}

export default function AdminJobRoleCandidate() {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [page, setPage] = useState(1);

  // Drawer xem / sửa danh sách Skill Candidate của một Job Role
  const [activeRoleId, setActiveRoleId] = useState(null);
  const [drawerBusy, setDrawerBusy] = useState(false);
  const [editRoleName, setEditRoleName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [savingRoleEdit, setSavingRoleEdit] = useState(false);

  // Modal tạo mới Job Role + Skill Candidate
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newCandidateIds, setNewCandidateIds] = useState([]);
  const [newCandidateLabels, setNewCandidateLabels] = useState(() => new Map());
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');

  const fetchRoles = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await adminApi.getJobRoles({ activeOnly: false });
      setRoles(Array.isArray(data) ? data : []);
    } catch {
      setError('Không thể tải danh sách vai trò nghề nghiệp từ máy chủ.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const activeRole = useMemo(
    () => roles.find((r) => r.role_id === activeRoleId) || null,
    [roles, activeRoleId],
  );

  useEffect(() => {
    if (activeRole) {
      setEditRoleName(activeRole.role_name || '');
      setEditDescription(activeRole.description || '');
    }
  }, [activeRole]);

  // Lọc theo tên Job Role, alias hoặc tên Skill Candidate
  const filteredRoles = useMemo(() => {
    const q = searchInput.trim().toLowerCase();
    if (!q) return roles;
    return roles.filter((role) => {
      const matchName = (role.role_name || '').toLowerCase().includes(q);
      const matchAlias = (role.aliases || []).some((a) => a.toLowerCase().includes(q));
      const matchCandidate = (role.candidate_skills || []).some((s) =>
        (s.skill || '').toLowerCase().includes(q),
      );
      return matchName || matchAlias || matchCandidate;
    });
  }, [roles, searchInput]);

  const totalPages = Math.max(1, Math.ceil(filteredRoles.length / ROLE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRoles = useMemo(
    () => filteredRoles.slice((safePage - 1) * ROLE_PAGE_SIZE, safePage * ROLE_PAGE_SIZE),
    [filteredRoles, safePage],
  );

  async function handleDeleteRole(role) {
    const candidateCount = role.candidate_skills?.length || 0;
    const confirmMsg =
      candidateCount > 0
        ? `Bạn có chắc chắn muốn xóa vai trò "${role.role_name}" cùng ${candidateCount} kỹ năng đích (skill candidate)?`
        : `Bạn có chắc chắn muốn xóa vai trò "${role.role_name}"?`;

    if (!window.confirm(confirmMsg)) return;

    try {
      await adminApi.deleteJobRoleWithCandidates(role.role_id);
      if (activeRoleId === role.role_id) {
        setActiveRoleId(null);
      }
      await fetchRoles();
    } catch (err) {
      const detail = err?.response?.data?.detail;
      alert(typeof detail === 'string' ? detail : 'Không thể xóa vai trò. Vui lòng thử lại.');
    }
  }

  async function handleSaveRoleDetails(e) {
    e.preventDefault();
    if (!activeRole || !editRoleName.trim()) return;
    setSavingRoleEdit(true);
    try {
      const updated = await adminApi.updateJobRole(activeRole.role_id, {
        role_name: editRoleName.trim(),
        description: editDescription.trim() || null,
      });
      setRoles((prev) =>
        prev.map((r) => (r.role_id === updated.role_id ? updated : r)),
      );
    } catch (err) {
      const detail = err?.response?.data?.detail;
      alert(typeof detail === 'string' ? detail : 'Không thể cập nhật thông tin vai trò.');
    } finally {
      setSavingRoleEdit(false);
    }
  }

  async function handleRemoveCandidateFromActiveRole(skillId) {
    if (!activeRole || drawerBusy) return;
    setDrawerBusy(true);
    try {
      const updated = await adminApi.removeRoleCandidateSkill(activeRole.role_id, skillId);
      setRoles((prev) =>
        prev.map((r) => (r.role_id === updated.role_id ? updated : r)),
      );
    } catch (err) {
      const detail = err?.response?.data?.detail;
      alert(typeof detail === 'string' ? detail : 'Không thể gỡ kỹ năng đích.');
    } finally {
      setDrawerBusy(false);
    }
  }

  async function handleToggleCandidateOnActiveRole(skill) {
    if (!activeRole || drawerBusy) return;
    const exists = (activeRole.candidate_skills || []).some(
      (s) => s.skill_id === skill.skill_id,
    );
    setDrawerBusy(true);
    try {
      const updated = exists
        ? await adminApi.removeRoleCandidateSkill(activeRole.role_id, skill.skill_id)
        : await adminApi.addRoleCandidateSkill(activeRole.role_id, skill.skill_id);
      setRoles((prev) =>
        prev.map((r) => (r.role_id === updated.role_id ? updated : r)),
      );
    } catch (err) {
      const detail = err?.response?.data?.detail;
      alert(typeof detail === 'string' ? detail : 'Không thể cập nhật kỹ năng đích.');
    } finally {
      setDrawerBusy(false);
    }
  }

  function handleOpenCreateModal() {
    setNewRoleName('');
    setNewRoleDesc('');
    setNewCandidateIds([]);
    setNewCandidateLabels(new Map());
    setCreateError('');
    setCreateModalOpen(true);
  }

  function handleToggleNewCandidate(skill) {
    setNewCandidateIds((prev) =>
      prev.includes(skill.skill_id)
        ? prev.filter((id) => id !== skill.skill_id)
        : [...prev, skill.skill_id],
    );
    setNewCandidateLabels((prev) => {
      const next = new Map(prev);
      next.set(skill.skill_id, skill.skill);
      return next;
    });
  }

  async function handleCreateJobRole(e) {
    e.preventDefault();
    if (!newRoleName.trim()) {
      setCreateError('Vui lòng nhập tên vai trò nghề nghiệp.');
      return;
    }

    setCreating(true);
    setCreateError('');
    try {
      const created = await adminApi.createJobRole({
        role_name: newRoleName.trim(),
        description: newRoleDesc.trim() || null,
        candidate_skill_ids: newCandidateIds,
      });
      setCreateModalOpen(false);
      await fetchRoles();
      if (created?.role_id) {
        setActiveRoleId(created.role_id);
      }
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setCreateError(
        typeof detail === 'string' ? detail : 'Không thể tạo vai trò mới. Vui lòng thử lại.',
      );
    } finally {
      setCreating(false);
    }
  }

  const activeCandidateIds = useMemo(
    () => (activeRole?.candidate_skills || []).map((s) => s.skill_id),
    [activeRole],
  );
  const activeCandidateMap = useMemo(
    () =>
      new Map((activeRole?.candidate_skills || []).map((s) => [s.skill_id, s.skill])),
    [activeRole],
  );

  return (
    <>
      <div className={styles.head}>
        <div>
          <div className={styles.headTitleWrap}>
            <h1>Vai trò nghề nghiệp & Skill Candidate</h1>
            {roles.length > 0 && (
              <span className={styles.totalBadge}>({roles.length} vai trò)</span>
            )}
          </div>
          <p className={styles.pageSubtitle}>
            Quản lý danh sách Job Role và các kỹ năng đích (Skill Candidate) phục vụ gợi ý lộ trình AI.
          </p>
        </div>
      </div>

      <div className={`${styles.split} ${!activeRole ? styles.splitClosed : ''}`}>
        <div className={styles.tableStack}>
          {/* Thanh tìm kiếm + nút Thêm Job Role bên cạnh */}
          <div className={styles.toolbarRow}>
            <div className={styles.searchBar}>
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
                className={styles.searchInput}
                placeholder="Tìm kiếm theo tên Job Role hoặc Skill Candidate..."
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  setPage(1);
                }}
                aria-label="Tìm kiếm Job Role hoặc Skill Candidate"
              />
              {searchInput && (
                <button
                  type="button"
                  className={styles.clearSearchBtn}
                  onClick={() => {
                    setSearchInput('');
                    setPage(1);
                  }}
                  aria-label="Xóa từ khóa tìm kiếm"
                >
                  ✕
                </button>
              )}
            </div>

            <button type="button" className={styles.addBtn} onClick={handleOpenCreateModal}>
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              Add new Job role
            </button>
          </div>

          {error && <div className={styles.errorBanner}>{error}</div>}

          {/* Bảng danh sách Job Roles */}
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th style={{ width: '44%' }}>Job Role</th>
                  <th style={{ width: '38%' }}>Skill Candidate</th>
                  <th style={{ width: '18%', textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      Đang tải danh sách vai trò nghề nghiệp...
                    </td>
                  </tr>
                ) : filteredRoles.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                      {searchInput.trim()
                        ? `Không tìm thấy vai trò hoặc kỹ năng đích nào khớp với "${searchInput.trim()}"`
                        : 'Chưa có vai trò nghề nghiệp nào.'}
                    </td>
                  </tr>
                ) : (
                  paginatedRoles.map((role) => {
                    const isSelected = activeRole?.role_id === role.role_id;
                    const candidateCount = role.candidate_skills?.length || 0;

                    return (
                      <tr key={role.role_id} className={isSelected ? styles.rowActive : ''}>
                        <td>
                          <div className={styles.roleName}>
                            <span>{role.role_name}</span>
                            <span
                              className={
                                role.is_active
                                  ? styles.statusBadgeActive
                                  : styles.statusBadgeInactive
                              }
                            >
                              {role.is_active ? 'Hoạt động' : 'Vô hiệu hóa'}
                            </span>
                          </div>
                          {role.description && (
                            <div className={styles.roleDesc} title={role.description}>
                              {role.description}
                            </div>
                          )}
                        </td>

                        <td>
                          <div className={styles.candidatePreviewCell}>
                            <span className={styles.candidateCountBadge}>
                              {candidateCount} skill
                            </span>
                            <button
                              type="button"
                              className={styles.seeCandidateBtn}
                              onClick={() =>
                                setActiveRoleId(isSelected ? null : role.role_id)
                              }
                            >
                              See list skill Candidate
                            </button>
                          </div>
                        </td>

                        <td>
                          <div className={styles.actions}>
                            <button
                              type="button"
                              className={`${styles.iconBtn} ${styles.deleteBtn}`}
                              aria-label={`Xóa ${role.role_name}`}
                              title="Xóa Job Role và toàn bộ Skill Candidate"
                              onClick={() => handleDeleteRole(role)}
                            >
                              <svg
                                aria-hidden="true"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M3 6h18" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.paginationWrap}>
            <Pagination
              page={safePage}
              totalPages={totalPages}
              onChange={setPage}
              label="Phân trang vai trò nghề nghiệp"
            />
          </div>
        </div>

        {/* Drawer xem & chỉnh sửa Skill Candidate của Job Role đang chọn */}
        {activeRole && (
          <aside className={styles.drawer} aria-label="Chi tiết Skill Candidate">
            <div className={styles.drawerHeader}>
              <div className={styles.drawerTitleGroup}>
                <span className={styles.drawerEyebrow}>SKILL CANDIDATE</span>
                <h2>{activeRole.role_name}</h2>
              </div>
              <button
                type="button"
                className={styles.iconBtn}
                onClick={() => setActiveRoleId(null)}
                aria-label="Đóng bảng chi tiết"
              >
                ✕
              </button>
            </div>

            <div className={styles.drawerBody}>
              {/* Sửa tên & mô tả vai trò */}
              <form onSubmit={handleSaveRoleDetails} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div className={styles.formGroup}>
                  <label htmlFor="edit-role-name">Tên Job Role</label>
                  <input
                    id="edit-role-name"
                    className={styles.formInput}
                    value={editRoleName}
                    onChange={(e) => setEditRoleName(e.target.value)}
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="edit-role-desc">Mô tả</label>
                  <textarea
                    id="edit-role-desc"
                    className={styles.formTextarea}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    placeholder="Mô tả ngắn về vai trò..."
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="submit"
                    className={styles.saveBtn}
                    disabled={savingRoleEdit}
                  >
                    {savingRoleEdit ? 'Đang lưu...' : 'Lưu thông tin'}
                  </button>
                </div>
              </form>

              {/* Danh sách Skill Candidate hiện tại */}
              <div>
                <h3 className={styles.sectionLabel}>
                  Danh sách Skill Candidate ({activeRole.candidate_skills?.length || 0})
                </h3>
                {!activeRole.candidate_skills || activeRole.candidate_skills.length === 0 ? (
                  <div className={styles.emptyCandidates}>
                    Vai trò này chưa có kỹ năng đích nào.
                  </div>
                ) : (
                  <div className={styles.candidateList}>
                    {activeRole.candidate_skills.map((skill) => (
                      <div key={skill.skill_id} className={styles.candidateItem}>
                        <span className={styles.candidateItemName}>
                          {skill.skill}
                          <span className={styles.candidateItemId}>#{skill.skill_id}</span>
                        </span>
                        <button
                          type="button"
                          className={styles.candidateRemoveBtn}
                          disabled={drawerBusy}
                          onClick={() => handleRemoveCandidateFromActiveRole(skill.skill_id)}
                          aria-label={`Gỡ ${skill.skill}`}
                          title="Gỡ kỹ năng khỏi vai trò"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Thêm / Bỏ chọn Skill Candidate từ kho kỹ năng */}
              <div>
                <h3 className={styles.sectionLabel}>Thêm Skill Candidate</h3>
                <SkillCandidatePicker
                  selectedSkillIds={activeCandidateIds}
                  selectedSkillsMap={activeCandidateMap}
                  onToggleSkill={handleToggleCandidateOnActiveRole}
                />
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Modal thêm mới Job Role */}
      {createModalOpen &&
        createPortal(
          <div
            className={styles.modalBackdrop}
            onClick={(e) => {
              if (e.target === e.currentTarget) setCreateModalOpen(false);
            }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-job-role-title"
          >
            <form className={styles.modal} onSubmit={handleCreateJobRole}>
              <div className={styles.modalHeader}>
                <h2 id="create-job-role-title">Thêm Job Role mới</h2>
                <button
                  type="button"
                  className={styles.iconBtn}
                  onClick={() => setCreateModalOpen(false)}
                  aria-label="Đóng hộp thoại"
                >
                  ✕
                </button>
              </div>

              <div className={styles.modalBody}>
                {createError && <div className={styles.errorBanner}>{createError}</div>}

                <div className={styles.formGroup}>
                  <label htmlFor="new-job-role-name">Tên Job Role *</label>
                  <input
                    id="new-job-role-name"
                    className={styles.formInput}
                    placeholder="Ví dụ: Backend Developer, Data Engineer..."
                    value={newRoleName}
                    onChange={(e) => setNewRoleName(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="new-job-role-desc">Mô tả</label>
                  <textarea
                    id="new-job-role-desc"
                    className={styles.formTextarea}
                    placeholder="Mô tả ngắn về vai trò nghề nghiệp..."
                    value={newRoleDesc}
                    onChange={(e) => setNewRoleDesc(e.target.value)}
                  />
                </div>

                <div className={styles.formGroup}>
                  <label>Chọn Skill Candidate ({newCandidateIds.length} đã chọn)</label>
                  <SkillCandidatePicker
                    selectedSkillIds={newCandidateIds}
                    selectedSkillsMap={newCandidateLabels}
                    onToggleSkill={handleToggleNewCandidate}
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setCreateModalOpen(false)}
                >
                  Hủy
                </button>
                <button type="submit" className={styles.saveBtn} disabled={creating}>
                  {creating ? 'Đang tạo...' : 'Tạo Job Role'}
                </button>
              </div>
            </form>
          </div>,
          document.body,
        )}
    </>
  );
}
