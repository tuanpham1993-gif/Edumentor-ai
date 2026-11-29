// Trang Quản trị lộ trình người dùng (/admin/user-paths) — F14
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  getAdminLearningPathProfile,
  getAdminUserLearningPaths,
  getAdminUsersWithPaths,
} from '../../../api/learningPaths.api.js';
import Pagination from '../../common/components/Pagination.jsx';
import PathGraph2 from '../../learning_path2/components/PathGraph2.jsx';
import ProfileView, { fromNormalized } from '../../learning_path2/components/ProfileView.jsx';
import { STATE_META } from '../../learning_path2/labels.js';
import previewStyles from '../../learning_path2/styles/PathPages2.module.css';
import { getLearningPathSummary } from '../../../utils/learningPathUtils.js';
import styles from '../styles/AdminUserPaths.module.css';

const PATHS_PER_PAGE = 9; // 3 cards x 3 rows

const STATUS_LABELS = {
  ongoing: 'Đang theo',
  completed: 'Hoàn thành',
  abandoned: 'Đã từ bỏ',
};

function getInitials(name, email) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('vi-VN');
}

function buildGraphFromPath(path) {
  const timeReqs = path?.generated_graph?.node_time_requirements ?? {};
  return {
    nodes: (path?.nodes ?? []).map((n) => ({
      ...n,
      skill_name: n.skill?.skill,
      estimated_hours: timeReqs[String(n.skill_id)] ?? null,
    })),
    edges: path?.edges ?? [],
    layer: path?.generated_graph?.layer ?? {},
  };
}

function computePreviewStats(path, states) {
  const nodes = path?.nodes ?? [];
  let known = 0;
  let completed = 0;
  let learning = 0;
  let eligibleNow = 0;
  let remaining = 0;

  nodes.forEach((n) => {
    const st = states[String(n.skill_id)] ?? 'locked';
    if (st === 'known') known += 1;
    else if (st === 'completed') completed += 1;
    else if (st === 'learning') learning += 1;
    else if (st === 'eligible') eligibleNow += 1;
    if (!['known', 'completed', 'satisfied'].includes(st)) remaining += 1;
  });

  return {
    known,
    completed,
    learning,
    eligible_now: eligibleNow,
    remaining_to_learn: remaining,
  };
}

function PathPreviewReadonlyModal({ path, onClose }) {
  const [tab, setTab] = useState('graph');
  const [selectedNode, setSelectedNode] = useState(null);
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    setTab('graph');
    setSelectedNode(null);
    setProfileData(null);
    if (!path?.record_id || !path?.has_profile) return undefined;

    let active = true;
    getAdminLearningPathProfile(path.record_id)
      .then((res) => {
        if (active) setProfileData(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [path]);

  if (!path) return null;

  const graph = buildGraphFromPath(path);
  const states = path.generated_graph?.node_states ?? {};
  const targets =
    path.generated_graph?.targets?.length > 0
      ? path.generated_graph.targets
      : (path.nodes ?? [])
          .filter((n) => n.is_target)
          .map((n) => ({
            skill_id: n.skill_id,
            skill_name: n.skill?.skill ?? `#${n.skill_id}`,
            source: 'technology',
          }));
  const warnings = path.generated_graph?.warnings ?? [];
  const stats = computePreviewStats(path, states);
  const roleName = path.generated_graph?.role_name || profileData?.profile?.role_name;

  return createPortal(
    <div
      className={styles.previewModalBackdrop}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-path-preview-title"
    >
      <div className={styles.previewModal}>
        <div className={styles.previewModalHeader}>
          <h2 id="admin-path-preview-title">Xem trước lộ trình người dùng (Chỉ xem)</h2>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>
            Đóng
          </button>
        </div>

        <div className={styles.previewModalBody}>
          <header className={previewStyles.previewHero}>
            <div className={previewStyles.previewHeroText}>
              <span className={previewStyles.eyebrow}>
                Lộ trình #{path.record_id} · {STATUS_LABELS[path.status] || path.status}
              </span>
              <h1>{path.original_query}</h1>
              <div className={previewStyles.tagRow}>
                <span className={previewStyles.tag}>
                  {path.goal_type === 'project' ? '🛠 Dự án' : '🎓 Nghề nghiệp'}
                </span>
                {roleName && <span className={previewStyles.tagAccent}>Vị trí: {roleName}</span>}
                {path.generated_graph?.retrieval_status === 'incomplete' && (
                  <span className={previewStyles.tagWarn}>Đồ thị bị rút gọn</span>
                )}
              </div>
            </div>

            {graph.nodes.length > 0 && (
              <div className={previewStyles.statGrid}>
                <div>
                  <strong>{stats.remaining_to_learn}</strong>
                  <span>kỹ năng cần học</span>
                </div>
                <div>
                  <strong>{stats.eligible_now}</strong>
                  <span>học được ngay</span>
                </div>
                <div>
                  <strong>{stats.known + stats.completed}</strong>
                  <span>đã biết / hoàn thành</span>
                </div>
                <div>
                  <strong>{stats.learning}</strong>
                  <span>đang học</span>
                </div>
              </div>
            )}
          </header>

          {targets.length > 0 && (
            <div className={previewStyles.targetStrip}>
              <span>Kỹ năng đích:</span>
              {targets.map((t) => (
                <span key={t.skill_id} className={previewStyles.targetChip}>
                  {t.skill_name}
                  <small>{t.source === 'role' ? 'vị trí' : 'công nghệ'}</small>
                </span>
              ))}
            </div>
          )}

          <nav className={previewStyles.tabs} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'graph'}
              onClick={() => setTab('graph')}
              className={tab === 'graph' ? previewStyles.tabActive : ''}
            >
              Đồ thị kỹ năng
            </button>
            {profileData?.profile && (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'profile'}
                onClick={() => setTab('profile')}
                className={tab === 'profile' ? previewStyles.tabActive : ''}
              >
                AI hiểu về người dùng
              </button>
            )}
          </nav>

          {tab === 'graph' ? (
            <div className={previewStyles.graphLayout}>
              <PathGraph2
                graph={graph}
                states={states}
                selectedId={selectedNode?.skillId}
                onSelect={setSelectedNode}
                height={500}
              />
              <aside className={previewStyles.sidePanel}>
                {selectedNode ? (
                  <>
                    <span className={previewStyles.eyebrow}>
                      {STATE_META[selectedNode.state]?.label}
                    </span>
                    <h3>{selectedNode.skillName}</h3>
                    <p className={previewStyles.muted}>{STATE_META[selectedNode.state]?.hint}</p>
                    {selectedNode.isTarget && (
                      <p className={previewStyles.tagAccent}>★ Kỹ năng đích của lộ trình</p>
                    )}
                  </>
                ) : (
                  <>
                    <h3>Cách đọc đồ thị</h3>
                    <p className={previewStyles.muted}>
                      Học từ trái sang phải. Ô <b>Học ngay</b> là điểm bắt đầu; ô <b>Đã biết</b> là
                      kỹ năng AI ghi nhận từ mô tả và hồ sơ của người dùng.
                    </p>
                    <p className={previewStyles.muted}>Bấm vào một kỹ năng để xem chi tiết.</p>
                  </>
                )}
                {warnings.length > 0 && (
                  <details className={previewStyles.warnings}>
                    <summary>Ghi chú kỹ thuật ({warnings.length})</summary>
                    <ul>
                      {warnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </aside>
            </div>
          ) : (
            profileData?.profile && (
              <ProfileView
                view={fromNormalized(profileData.profile, {
                  role_name: roleName,
                })}
              />
            )
          )}
        </div>

        <div className={styles.previewModalFooter}>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>
            Hủy
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default function AdminUserPathsPage() {
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [userPaths, setUserPaths] = useState([]);
  const [loadingPaths, setLoadingPaths] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'ongoing' | 'completed' | 'abandoned'
  const [pathPage, setPathPage] = useState(1);

  const [selectedPathId, setSelectedPathId] = useState(null);
  const [modalPath, setModalPath] = useState(null);

  // Tải danh sách người dùng
  useEffect(() => {
    let active = true;
    setLoadingUsers(true);
    getAdminUsersWithPaths()
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setUsers(list);
        if (list.length > 0) {
          setSelectedUserId((prev) => prev ?? list[0].user_id);
        }
      })
      .catch(() => {
        if (active) setUsers([]);
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Lọc người dùng theo tên hoặc email
  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.full_name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q),
    );
  }, [users, searchQuery]);

  const activeUser = useMemo(
    () => users.find((u) => u.user_id === selectedUserId) || filteredUsers[0] || null,
    [users, filteredUsers, selectedUserId],
  );

  // Tải lộ trình của người dùng đang chọn
  const fetchUserPaths = useCallback(async (studentId) => {
    if (!studentId) {
      setUserPaths([]);
      return;
    }
    setLoadingPaths(true);
    try {
      const res = await getAdminUserLearningPaths(studentId, { skip: 0, limit: 200 });
      const items = Array.isArray(res?.data) ? res.data : [];
      setUserPaths(items);
      setSelectedPathId(items[0]?.record_id ?? null);
      setPathPage(1);
    } catch {
      setUserPaths([]);
      setSelectedPathId(null);
    } finally {
      setLoadingPaths(false);
    }
  }, []);

  useEffect(() => {
    if (activeUser?.user_id) {
      fetchUserPaths(activeUser.user_id);
    }
  }, [activeUser?.user_id, fetchUserPaths]);

  const filteredUserPaths = useMemo(() => {
    if (statusFilter === 'all') return userPaths;
    return userPaths.filter((p) => p.status === statusFilter);
  }, [userPaths, statusFilter]);

  const totalPathPages = Math.max(1, Math.ceil(filteredUserPaths.length / PATHS_PER_PAGE));
  const safePathPage = Math.min(pathPage, totalPathPages);
  const paginatedPaths = useMemo(
    () =>
      filteredUserPaths.slice(
        (safePathPage - 1) * PATHS_PER_PAGE,
        safePathPage * PATHS_PER_PAGE,
      ),
    [filteredUserPaths, safePathPage],
  );

  const activePath = useMemo(
    () =>
      filteredUserPaths.find((p) => p.record_id === selectedPathId) ||
      filteredUserPaths[0] ||
      null,
    [filteredUserPaths, selectedPathId],
  );

  function handleSelectUser(u) {
    setSelectedUserId(u.user_id);
    setStatusFilter('all');
    setPathPage(1);
  }

  function handleTogglePopularGoal(goalTitle) {
    setSelectedPopularGoal((prev) => (prev === goalTitle ? '' : goalTitle));
    setPage(1);
  }

  function handleChangeViewMode(mode) {
    setViewMode(mode);
    setPage(1);
  }

  function handleSelectPath(pathId) {
    setSelectedPathId(pathId);
    setSelectedSkillNode(null);
  }

  function handleResetFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedPopularGoal('');
    setViewMode('user');
    setPage(1);
  }

  function handleTabKeyDown(e, index) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = (index + 1) % STATUS_TABS.length;
      setStatusFilter(STATUS_TABS[next].key);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = (index - 1 + STATUS_TABS.length) % STATUS_TABS.length;
      setStatusFilter(STATUS_TABS[prev].key);
      tabRefs.current[prev]?.focus();
    }
  }

  const stats = overview?.stats;
  const popularGoals = overview?.popular_goals || [];
  const visibleGoals = showAllGoals ? popularGoals : popularGoals.slice(0, 4);
  const totalPages = Math.max(1, Math.ceil(totalUsers / pageSize));
  const activeUserSummary = users.find((u) => u.user_id === selectedUserId) || null;
  const activeUserInfo = userDetail?.user || activeUserSummary;

  return (
    <>
      <div className={styles.pageHead}>
        <h1>Lộ trình người dùng</h1>
        <p className={styles.pageSubtitle}>
          Xem mục tiêu, lộ trình học tập và tiến độ kỹ năng của từng người dùng. Chỉ xem, không chỉnh sửa thay người dùng.
        </p>
      </div>

      <div className={styles.splitLayout}>
        {/* Cột trái: Chỉ tìm kiếm theo Người dùng */}
        <div className={styles.leftCol}>
          <div className={styles.segmentedToggle} style={{ gridTemplateColumns: '1fr' }}>
            <div className={`${styles.segBtn} ${styles.segBtnActive}`} style={{ textAlign: 'center' }}>
              Người dùng
            </div>
          </div>

          <div className={styles.searchBox}>
            <svg
              aria-hidden="true"
              width="17"
              height="17"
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
              placeholder="Tìm tên hoặc email người dùng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Tìm tên hoặc email người dùng"
            />
            {searchInput && (
              <button
                type="button"
                className={styles.clearSearchBtn}
                onClick={() => setSearchInput('')}
                aria-label="Xóa từ khóa tìm kiếm"
              >
                ×
              </button>
            )}
          </div>

          <div className={styles.userList}>
            {loadingUsers ? (
              <div style={{ padding: '18px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                Đang tải danh sách người dùng...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div style={{ padding: '18px', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                Không tìm thấy người dùng phù hợp.
              </div>
            ) : (
              filteredUsers.map((u) => {
                const isSelected = activeUser && activeUser.user_id === u.user_id;
                return (
                  <button
                    key={u.user_id}
                    type="button"
                    className={`${styles.userCard} ${isSelected ? styles.userCardActive : ''}`}
                    onClick={() => handleSelectUser(u)}
                  >
                    <span className={styles.userAvatar}>
                      {getInitials(u.full_name, u.email)}
                    </span>
                    <div className={styles.userMeta}>
                      <span className={styles.userName}>{u.full_name}</span>
                      <span className={styles.userEmail}>{u.email}</span>
                      <span className={styles.userSummary}>
                        {u.total_paths} lộ trình · {u.ongoing_paths} đang theo
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Cột phải: Thông tin User & Lộ trình */}
        <div className={styles.rightCol}>
          {activeUser ? (
            <>
              <div className={styles.userHeaderCard}>
                <div className={styles.userHeaderLeft}>
                  <span className={styles.userHeaderAvatar}>
                    {getInitials(activeUser.full_name, activeUser.email)}
                  </span>
                  <div className={styles.userHeaderInfo}>
                    <h2>{activeUser.full_name}</h2>
                    <div className={styles.userHeaderMeta}>
                      {activeUser.email} · tham gia {formatDate(activeUser.created_at)}
                    </div>
                  </div>
                </div>

                <span className={styles.readonlyBadge}>Chỉ xem</span>
              </div>

              {/* Tab trạng thái: Tất cả, Đang theo, Hoàn thành, Đã từ bỏ */}
              <div className={styles.pathStatusTabs}>
                <button
                  type="button"
                  className={`${styles.statusTabBtn} ${
                    statusFilter === 'all' ? styles.statusTabBtnActive : ''
                  }`}
                  onClick={() => {
                    setStatusFilter('all');
                    setPathPage(1);
                  }}
                >
                  Tất cả ({userPaths.length})
                </button>
                <button
                  type="button"
                  className={`${styles.statusTabBtn} ${
                    statusFilter === 'ongoing' ? styles.statusTabBtnActive : ''
                  }`}
                  onClick={() => {
                    setStatusFilter('ongoing');
                    setPathPage(1);
                  }}
                >
                  Đang theo ({userPaths.filter((p) => p.status === 'ongoing').length})
                </button>
                <button
                  type="button"
                  className={`${styles.statusTabBtn} ${
                    statusFilter === 'completed' ? styles.statusTabBtnActive : ''
                  }`}
                  onClick={() => {
                    setStatusFilter('completed');
                    setPathPage(1);
                  }}
                >
                  Hoàn thành ({userPaths.filter((p) => p.status === 'completed').length})
                </button>
                <button
                  type="button"
                  className={`${styles.statusTabBtn} ${
                    statusFilter === 'abandoned' ? styles.statusTabBtnActive : ''
                  }`}
                  onClick={() => {
                    setStatusFilter('abandoned');
                    setPathPage(1);
                  }}
                >
                  Đã từ bỏ ({userPaths.filter((p) => p.status === 'abandoned').length})
                </button>
              </div>

              {/* Các thẻ lộ trình của người dùng (3 card x 3 row = 9/trang) */}
              {loadingPaths ? (
                <div
                  style={{
                    padding: '32px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    background: 'var(--card)',
                    borderRadius: '12px',
                  }}
                >
                  Đang tải danh sách lộ trình...
                </div>
              ) : filteredUserPaths.length === 0 ? (
                <div
                  style={{
                    padding: '32px',
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                    background: 'var(--card)',
                    borderRadius: '12px',
                  }}
                >
                  Người dùng này chưa có lộ trình nào ở trạng thái đã chọn.
                </div>
              ) : (
                <>
                  <div className={styles.pathCardsGrid}>
                    {paginatedPaths.map((p) => {
                      const isSelected = activePath && activePath.record_id === p.record_id;
                      const { completedSkills, totalSkills, progressPercentage } =
                        getLearningPathSummary(p);
                      const roleName =
                        p.generated_graph?.role_name ||
                        (p.goal_type === 'project' ? 'Dự án cá nhân' : 'Chưa gắn vai trò');

                      let badgeClass = styles.badgeOngoing;
                      if (p.status === 'completed') badgeClass = styles.badgeCompleted;
                      if (p.status === 'abandoned') badgeClass = styles.badgeAbandoned;

                      return (
                        <button
                          key={p.record_id}
                          type="button"
                          className={`${styles.pathCard} ${isSelected ? styles.pathCardActive : ''}`}
                          onClick={() => {
                            setSelectedPathId(p.record_id);
                            setModalPath(p);
                          }}
                        >
                          <div className={styles.pathCardTop}>
                            <span className={styles.pathGoalLabel}>MỤC TIÊU</span>
                            <span className={`${styles.pathStatusBadge} ${badgeClass}`}>
                              {STATUS_LABELS[p.status] || p.status}
                            </span>
                          </div>

                          <div className={styles.pathCardTitle}>“{p.original_query}”</div>
                          <div className={styles.pathCardTemplate}>{roleName}</div>
                          <div className={styles.pathCardProgress}>
                            {completedSkills}/{totalSkills} kỹ năng · {progressPercentage}%
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {filteredUserPaths.length > PATHS_PER_PAGE && (
                    <div className={styles.paginationWrap}>
                      <Pagination
                        page={safePathPage}
                        totalPages={totalPathPages}
                        onChange={setPathPage}
                        label="Phân trang lộ trình người dùng"
                      />
                    </div>
                  )}
                </>
              )}
            </>
          ) : loadingDetail ? (
            <div className={styles.detailSkeleton} aria-busy="true">
              <div className={styles.skeletonHeader} />
              <div className={styles.skeletonGrid} />
              <div className={styles.skeletonCanvas} />
            </div>
          ) : !activeUserInfo ? (
            <div className={styles.emptyPanel}>
              Chọn một người dùng ở cột bên trái để xem chi tiết lộ trình học tập.
            </div>
          ) : (
            <>
              {/* Gộp User Header + Tab trạng thái thành 1 khối thống nhất */}
              <div className={styles.inspectorHeaderCard}>
                <div className={styles.userHeaderRow}>
                  <div className={styles.userHeaderLeft}>
                    <span className={styles.userHeaderAvatar}>
                      {activeUserInfo.avatar_url ? (
                        <img
                          src={activeUserInfo.avatar_url}
                          alt=""
                          className={styles.userAvatarImg}
                        />
                      ) : (
                        initials(activeUserInfo.full_name)
                      )}
                    </span>
                    <div className={styles.userHeaderInfo}>
                      <div className={styles.userNameRow}>
                        <h2>{activeUserInfo.full_name}</h2>
                        <span className={styles.roleBadge}>
                          {roleLabel(activeUserInfo.role)}
                        </span>
                      </div>
                      <div className={styles.userHeaderMeta}>
                        {activeUserInfo.email} · tham gia {formatDate(activeUserInfo.created_at)}
                        {activeUserSummary && (
                          <>
                            {' '}
                            · {activeUserSummary.known_skills_count} kỹ năng đã biết ·{' '}
                            {activeUserSummary.learning_skills_count} đang học
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className={styles.readonlyBadge}>Chỉ xem</span>
                </div>

                {/* Tab trạng thái lộ trình */}
                <div
                  className={styles.pathStatusTabs}
                  role="tablist"
                  aria-label="Trạng thái lộ trình"
                >
                  {STATUS_TABS.map((tab, idx) => {
                    const count = userDetail?.status_counts?.[tab.key] ?? 0;
                    const isActive = statusFilter === tab.key;
                    return (
                      <button
                        key={tab.key}
                        ref={(el) => {
                          tabRefs.current[idx] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        tabIndex={isActive ? 0 : -1}
                        className={`${styles.statusTabBtn} ${
                          isActive ? styles.statusTabBtnActive : ''
                        }`}
                        onClick={() => {
                          setStatusFilter(tab.key);
                          setSelectedSkillNode(null);
                        }}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      >
                        {tab.label} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Lưới 2 cột thẻ lộ trình gọn gàng để giữ đồ thị trong vùng nhìn đầu tiên */}
              {filteredUserPaths.length === 0 ? (
                <div className={styles.emptyPanel}>
                  Người dùng này chưa có lộ trình nào ở trạng thái đã chọn.
                </div>
              ) : (
                <div className={styles.pathCardsGrid}>
                  {filteredUserPaths.map((p) => {
                    const isSelected = activePath && activePath.record_id === p.record_id;
                    let badgeClass = styles.badgeOngoing;
                    if (p.status === 'completed') badgeClass = styles.badgeCompleted;
                    if (p.status === 'abandoned') badgeClass = styles.badgeAbandoned;

                    const percent =
                      p.progress_total > 0
                        ? Math.round((p.progress_known / p.progress_total) * 100)
                        : 0;

                    return (
                      <button
                        key={p.record_id}
                        type="button"
                        title={p.original_query}
                        aria-pressed={Boolean(isSelected)}
                        className={`${styles.pathCard} ${isSelected ? styles.pathCardActive : ''}`}
                        onClick={() => handleSelectPath(p.record_id)}
                      >
                        <div className={styles.pathCardTop}>
                          <span className={styles.pathGoalLabel}>
                            {GOAL_TYPE_LABELS[p.goal_type] || 'Mục tiêu'} · #{p.record_id}
                          </span>
                          <span className={`${styles.pathStatusBadge} ${badgeClass}`}>
                            {STATUS_LABELS[p.status] || p.status}
                          </span>
                        </div>

                        <div className={styles.pathCardTitle}>“{p.original_query}”</div>

                        <div className={styles.pathCardFooter}>
                          <div className={styles.pathProgressRow}>
                            <div
                              className={styles.progressTrack}
                              role="progressbar"
                              aria-valuemin={0}
                              aria-valuemax={p.progress_total}
                              aria-valuenow={p.progress_known}
                              aria-label={`Tiến độ ${p.original_query}`}
                            >
                              <div
                                className={styles.progressFill}
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <span className={styles.pathCardProgress}>
                              {p.progress_known}/{p.progress_total} đã biết
                            </span>
                          </div>

                          {(p.is_shared || p.cloned_from_id) && (
                            <div className={styles.pathMetaChips}>
                              {p.is_shared && (
                                <span className={styles.shareChip}>
                                  Chia sẻ · {p.clone_count} lượt
                                </span>
                              )}
                              {p.cloned_from_id && (
                                <span className={styles.cloneChip}>
                                  Từ #{p.cloned_from_id}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Chi tiết lộ trình & Đồ thị / Danh sách tiên quyết */}
              {activePath && (
                <div className={styles.pathDetailCard}>
                  <div className={styles.pathDetailHead}>
                    <div className={styles.pathDetailMain}>
                      <div className={styles.pathDetailEyebrowRow}>
                        <h3>Mục đích của lộ trình</h3>
                        <div
                          className={styles.viewModeSwitch}
                          role="radiogroup"
                          aria-label="Chế độ xem chi tiết lộ trình"
                        >
                          <button
                            type="button"
                            role="radio"
                            aria-checked={inspectorMode === 'graph'}
                            className={`${styles.viewModeBtn} ${
                              inspectorMode === 'graph' ? styles.viewModeBtnActive : ''
                            }`}
                            onClick={() => setInspectorMode('graph')}
                          >
                            Đồ thị
                          </button>
                          <button
                            type="button"
                            role="radio"
                            aria-checked={inspectorMode === 'list'}
                            className={`${styles.viewModeBtn} ${
                              inspectorMode === 'list' ? styles.viewModeBtnActive : ''
                            }`}
                            onClick={() => setInspectorMode('list')}
                          >
                            Danh sách ({activePath.nodes.length})
                          </button>
                        </div>
                      </div>
                      <div className={styles.pathDetailTitle}>“{activePath.original_query}”</div>
                      <div className={styles.pathDetailSubtitle}>
                        {GOAL_TYPE_LABELS[activePath.goal_type] || 'Lộ trình'} ·{' '}
                        {activePath.nodes.length} kỹ năng · {activePath.edges.length} kết nối
                        {activePath.is_shared && activePath.shared_at && (
                          <> · chia sẻ ngày {formatDate(activePath.shared_at)}</>
                        )}
                      </div>
                    </div>

                    <dl className={styles.pathMetaKv}>
                      <dt>Mã lộ trình</dt>
                      <dd>#{activePath.record_id}</dd>
                      <dt>Mục tiêu</dt>
                      <dd className={styles.highlightTarget}>
                        {activePath.target_skills && activePath.target_skills.length > 0
                          ? activePath.target_skills.join(', ')
                          : 'Theo toàn bộ lộ trình'}
                      </dd>
                      <dt>Tiến độ</dt>
                      <dd>
                        {activePath.progress_known}/{activePath.progress_total} đã biết
                        {activePath.progress_learning > 0 &&
                          ` · ${activePath.progress_learning} đang học`}
                      </dd>
                    </dl>
                  </div>

                  {activePath.nodes.length === 0 ? (
                    <div className={styles.emptyPanel}>
                      Lộ trình này hiện chưa có kỹ năng nào.
                    </div>
                  ) : inspectorMode === 'graph' ? (
                    <>
                      <AdminRoadmapCanvas
                        nodes={activePath.nodes}
                        connections={activePath.edges}
                        mode="user"
                        selectedNodeId={selectedSkillNode?.id ?? null}
                        onNodeClick={(node) => setSelectedSkillNode(node)}
                      />

                      {selectedSkillNode && (
                        <div className={styles.skillInspectBar} role="status">
                          <div className={styles.skillInspectTop}>
                            <div className={styles.skillInspectMain}>
                              <span className={styles.skillInspectLabel}>Kỹ năng đang chọn:</span>
                              <strong className={styles.skillInspectName}>
                                {selectedSkillNode.name}
                              </strong>
                            </div>
                            <div className={styles.skillInspectMeta}>
                              <span className={styles.skillInspectChip}>
                                Vai trò:{' '}
                                {selectedSkillNode.isTarget
                                  ? 'Mục tiêu'
                                  : NODE_ROLE_LABELS[selectedSkillNode.role] ||
                                    'Kỹ năng trong lộ trình'}
                              </span>
                              <span
                                className={`${styles.skillInspectStatus} ${
                                  selectedSkillNode.rawStatus === 'known'
                                    ? styles.inspectKnown
                                    : selectedSkillNode.rawStatus === 'learning'
                                    ? styles.inspectLearning
                                    : styles.inspectUnlearned
                                }`}
                              >
                                {SKILL_STATUS_LABELS[selectedSkillNode.rawStatus] || 'Chưa học'}
                              </span>
                            </div>
                          </div>

                          {(selectedSkillNode.prerequisites?.length > 0 ||
                            selectedSkillNode.unlocks?.length > 0) && (
                            <div className={styles.skillRelationsRow}>
                              {selectedSkillNode.prerequisites?.length > 0 && (
                                <span className={styles.skillRelationText}>
                                  <strong>Học sau:</strong>{' '}
                                  {selectedSkillNode.prerequisites.join(', ')}
                                </span>
                              )}
                              {selectedSkillNode.unlocks?.length > 0 && (
                                <span className={styles.skillRelationText}>
                                  <strong>Mở khóa cho:</strong>{' '}
                                  {selectedSkillNode.unlocks.join(', ')}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <ol className={styles.topoSkillList}>
                      {sortedNodesForList.map((node, idx) => {
                        const meta = layoutMetaById.get(String(node.skill_id));
                        const isSelected =
                          selectedSkillNode &&
                          String(selectedSkillNode.id) === String(node.skill_id);
                        const statusKey = node.user_skill_status || 'unlearned';
                        const statusClass =
                          statusKey === 'known'
                            ? styles.inspectKnown
                            : statusKey === 'learning'
                            ? styles.inspectLearning
                            : styles.inspectUnlearned;

                        return (
                          <li key={node.skill_id}>
                            <button
                              type="button"
                              aria-pressed={Boolean(isSelected)}
                              className={`${styles.topoSkillItem} ${
                                isSelected ? styles.topoSkillItemActive : ''
                              }`}
                              onClick={() =>
                                setSelectedSkillNode(
                                  meta || {
                                    id: String(node.skill_id),
                                    name: node.skill_name,
                                    role: node.node_role,
                                    isTarget: node.is_target,
                                    rawStatus: statusKey,
                                    prerequisites: node._topology?.prerequisiteNames || [],
                                    unlocks: [],
                                  }
                                )
                              }
                            >
                              <span className={styles.topoSkillIndex}>{idx + 1}</span>
                              <div className={styles.topoSkillBody}>
                                <span className={styles.topoSkillName}>{node.skill_name}</span>
                                <span className={styles.topoSkillHint}>
                                  {node._topology?.prerequisiteNames?.length > 0
                                    ? `↳ Cần: ${node._topology.prerequisiteNames.join(', ')}`
                                    : 'Nền tảng khởi đầu'}
                                </span>
                              </div>
                              <div className={styles.topoSkillBadges}>
                                {node.is_target && (
                                  <span className={styles.skillInspectChip}>Mục tiêu</span>
                                )}
                                <span className={`${styles.skillInspectStatus} ${statusClass}`}>
                                  {SKILL_STATUS_LABELS[statusKey] || 'Chưa học'}
                                </span>
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {modalPath && (
        <PathPreviewReadonlyModal path={modalPath} onClose={() => setModalPath(null)} />
      )}
    </>
  );
}
