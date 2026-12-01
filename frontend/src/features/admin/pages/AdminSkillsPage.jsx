// Trang Quản trị kỹ năng và quan hệ (/admin/skills) — F12
// Danh mục kỹ năng: /api/admin/skills (phân trang + tìm phía server) · Quan hệ kỹ năng: /api/skills/skill_relation (trong modal)
import React, { useEffect, useState } from 'react';
import { adminApi } from '../../../api/admin.api.js';
import { parseApiError } from '../../../utils/errors.js';
import AdminSkillRelationModal from '../components/AdminSkillRelationModal.jsx';
import styles from '../styles/AdminSkills.module.css';

const PAGE_SIZE = 60; // danh mục có hàng nghìn kỹ năng → tải theo trang + tìm phía server

export default function AdminSkillsPage() {
  const [skills, setSkills] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [newSkillName, setNewSkillName] = useState('');
  const [adding, setAdding] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);

  // Gõ tìm kiếm → chờ 300ms rồi tải lại trang 1
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      setError('');
      try {
        const data = await adminApi.getSkills({ page: 1, pageSize: PAGE_SIZE, search: searchQuery });
        if (cancelled) return;
        setSkills(data.items);
        setTotal(data.total);
        setPage(1);
      } catch (err) {
        if (!cancelled) setError(parseApiError(err).message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery]);

  async function handleLoadMore() {
    setLoadingMore(true);
    setError('');
    try {
      const next = page + 1;
      const data = await adminApi.getSkills({ page: next, pageSize: PAGE_SIZE, search: searchQuery });
      setSkills((prev) => {
        const seen = new Set(prev.map((s) => s.skill_id));
        return [...prev, ...data.items.filter((s) => !seen.has(s.skill_id))];
      });
      setTotal(data.total);
      setPage(next);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleAddSkill(e) {
    e.preventDefault();
    const name = newSkillName.trim();
    if (!name) return;

    setAdding(true);
    setError('');
    setInfo('');
    try {
      const created = await adminApi.createSkill(name);
      setSkills((prev) => [created, ...prev]);
      setTotal((t) => t + 1);
      setNewSkillName('');
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setAdding(false);
    }
  }

  async function handleDeleteSkill(sk) {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa kỹ năng "${sk.skill}"?`)) return;

    setError('');
    setInfo('');
    try {
      const res = await adminApi.deleteSkill(sk.skill_id);
      if (res.action === 'deactivated') {
        // Kỹ năng đang được dùng → backend chỉ vô hiệu hóa
        setSkills((prev) => prev.map((s) => (s.skill_id === sk.skill_id ? { ...s, is_active: false } : s)));
      } else {
        setSkills((prev) => prev.filter((s) => s.skill_id !== sk.skill_id));
        setTotal((t) => Math.max(0, t - 1));
        if (selectedSkill?.skill_id === sk.skill_id) setSelectedSkill(null);
      }
      setInfo(res.message);
    } catch (err) {
      setError(parseApiError(err).message);
    }
  }

  return (
    <>
      <h1 className={styles.pageTitle}>Kỹ năng và quan hệ kỹ năng</h1>

      <section className={styles.panel}>
        <div className={styles.panelHead}>
          <h2>Danh mục kỹ năng</h2>
          <span className={styles.panelCount}>
            {total.toLocaleString('vi-VN')} kỹ năng · bấm một kỹ năng để xem sơ đồ quan hệ
          </span>
        </div>

        {/* Thanh công cụ: Tìm kiếm & Thêm nhanh */}
        <div className={styles.skillTools}>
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
              placeholder="Tìm kỹ năng"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Tìm kỹ năng"
            />
          </div>

          <form className={styles.addForm} onSubmit={handleAddSkill}>
            <input
              className={styles.addInput}
              placeholder="Tên kỹ năng mới"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              aria-label="Tên kỹ năng mới"
            />
            <button type="submit" className={styles.addBtn} disabled={adding}>
              {adding ? 'Đang thêm…' : 'Thêm'}
            </button>
          </form>
        </div>

        {error && (
          <div className={`${styles.notice} ${styles.noticeError}`} role="alert">
            {error}
          </div>
        )}
        {info && (
          <div className={`${styles.notice} ${styles.noticeInfo}`} role="status">
            {info}
          </div>
        )}

        {/* Lưới các thẻ kỹ năng */}
        {loading ? (
          <p className={styles.emptyState}>Đang tải danh mục kỹ năng…</p>
        ) : skills.length === 0 ? (
          <p className={styles.emptyState}>Không có kỹ năng nào phù hợp.</p>
        ) : (
          <div className={styles.skillGrid}>
            {skills.map((sk) => (
              <div
                key={sk.skill_id}
                className={`${styles.skillCard} ${sk.is_active ? '' : styles.skillCardInactive}`}
              >
                <button
                  type="button"
                  className={styles.skillPick}
                  onClick={() => setSelectedSkill(sk)}
                  aria-haspopup="dialog"
                >
                  <b>{sk.skill}</b>
                  <span className={styles.skillSub}>
                    #{sk.skill_id}
                    {!sk.is_active && <span className={styles.statusBadge}>Đã vô hiệu hóa</span>}
                  </span>
                </button>

                {sk.is_active && (
                  <button
                    type="button"
                    className={styles.deleteIconBtn}
                    aria-label={`Xóa ${sk.skill}`}
                    onClick={() => handleDeleteSkill(sk)}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
                    </svg>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {!loading && skills.length < total && (
          <button type="button" className={styles.loadMoreBtn} onClick={handleLoadMore} disabled={loadingMore}>
            {loadingMore ? 'Đang tải…' : `Xem thêm (${skills.length.toLocaleString('vi-VN')} / ${total.toLocaleString('vi-VN')})`}
          </button>
        )}
      </section>

      {/* Modal sơ đồ quan hệ kỹ năng (tự tải / ghi quan hệ qua API) */}
      <AdminSkillRelationModal
        skill={selectedSkill}
        isOpen={Boolean(selectedSkill)}
        onClose={() => setSelectedSkill(null)}
        onSelectSkill={setSelectedSkill}
      />
    </>
  );
}
