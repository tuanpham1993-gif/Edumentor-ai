// Modal sơ đồ quan hệ kỹ năng (FĐ Admin · F12, Screen 3)
// Dữ liệu: /api/skills/skill_relation — GET công khai; tạo / sửa / xóa cần quyền admin.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { adminApi } from '../../../api/admin.api.js';
import { parseApiError } from '../../../utils/errors.js';
import styles from '../styles/AdminSkillRelationModal.module.css';

// Giá trị backend ↔ nhãn hiển thị
const RELATION_TYPES = [
  { value: 'prerequisite', label: 'Tiên quyết' },
  { value: 'extension', label: 'Mở rộng' },
  { value: 'related', label: 'Liên quan' },
];
const TYPE_CLASS = {
  prerequisite: styles.typePrerequisite,
  extension: styles.typeExtension,
  related: styles.typeRelated,
};

// Hướng quan hệ khi tạo mới, so với kỹ năng đang xem
const DIRECTIONS = [
  { value: 'incoming', label: 'Học trước kỹ năng này' }, // X → skill
  { value: 'outgoing', label: 'Mở ra từ kỹ năng này' }, // skill → X
];

const relKey = (r) => `${r.from_skill_id}-${r.to_skill_id}`;
const SUGGEST_LIMIT = 20;

export default function AdminSkillRelationModal({ skill, isOpen, onClose, onSelectSkill }) {
  const skillId = skill?.skill_id;

  const [relations, setRelations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState(null); // quan hệ đang lưu / xóa

  const [direction, setDirection] = useState('outgoing');
  const [relationType, setRelationType] = useState('prerequisite');
  const [query, setQuery] = useState('');
  const [target, setTarget] = useState(null); // { skill_id, skill }
  const [listOpen, setListOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const comboRef = useRef(null);

  const loadRelations = useCallback(async () => {
    if (!skillId) return;
    setLoading(true);
    setError('');
    try {
      setRelations(await adminApi.getSkillRelations(skillId));
    } catch (err) {
      setError(parseApiError(err).message);
      setRelations([]);
    } finally {
      setLoading(false);
    }
  }, [skillId]);

  // Đổi kỹ năng đang xem → tải lại quan hệ, xóa ô nhập
  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setTarget(null);
    loadRelations();
  }, [isOpen, loadRelations]);

  // Esc để đóng
  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  // Đóng danh sách gợi ý khi bấm ra ngoài
  useEffect(() => {
    if (!listOpen) return undefined;
    const onDown = (e) => comboRef.current && !comboRef.current.contains(e.target) && setListOpen(false);
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [listOpen]);

  const prerequisites = relations.filter((r) => r.to_skill_id === skillId);
  const unlocks = relations.filter((r) => r.from_skill_id === skillId);

  // Kỹ năng đã có quan hệ (theo bất kỳ chiều nào) thì không gợi ý nữa — backend cũng chặn
  const relatedIds = useMemo(() => {
    const ids = new Set([skillId]);
    relations.forEach((r) => {
      ids.add(r.from_skill_id);
      ids.add(r.to_skill_id);
    });
    return ids;
  }, [relations, skillId]);

  // Danh mục có hàng nghìn kỹ năng → tìm phía server (debounce 250ms)
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    if (!listOpen || target) return undefined;
    let cancelled = false;
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const data = await adminApi.getSkills({ page: 1, pageSize: SUGGEST_LIMIT, search: query, isActive: true });
        if (!cancelled) setResults(data.items);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, listOpen, target]);

  const suggestions = useMemo(
    () => results.filter((s) => !relatedIds.has(s.skill_id)),
    [results, relatedIds],
  );

  if (!isOpen || !skill) return null;

  function pickTarget(s) {
    setTarget(s);
    setQuery(s.skill);
    setListOpen(false);
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!target) {
      setError('Hãy chọn một kỹ năng trong danh sách gợi ý.');
      return;
    }
    const [fromSkillId, toSkillId] =
      direction === 'outgoing' ? [skillId, target.skill_id] : [target.skill_id, skillId];

    setCreating(true);
    setError('');
    try {
      const created = await adminApi.createSkillRelation({ fromSkillId, toSkillId, relationType });
      setRelations((prev) => [...prev, created]);
      setQuery('');
      setTarget(null);
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdateType(rel, newType) {
    const key = relKey(rel);
    setBusyKey(key);
    setError('');
    try {
      const updated = await adminApi.updateSkillRelation(rel.from_skill_id, rel.to_skill_id, newType);
      setRelations((prev) => prev.map((r) => (relKey(r) === key ? updated : r)));
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDelete(rel, otherName) {
    if (!window.confirm(`Xóa quan hệ giữa "${skill.skill}" và "${otherName}"?`)) return;
    const key = relKey(rel);
    setBusyKey(key);
    setError('');
    try {
      await adminApi.deleteSkillRelation(rel.from_skill_id, rel.to_skill_id);
      setRelations((prev) => prev.filter((r) => relKey(r) !== key));
    } catch (err) {
      setError(parseApiError(err).message);
    } finally {
      setBusyKey(null);
    }
  }

  function renderColumn(title, hint, items, side) {
    return (
      <section className={styles.column} aria-label={title}>
        <header className={styles.columnHead}>
          <span className={styles.columnTitle}>{title}</span>
          <span className={styles.columnCount}>{items.length}</span>
        </header>
        <p className={styles.columnHint}>{hint}</p>

        {loading ? (
          <div className={styles.skeleton} aria-hidden="true" />
        ) : items.length === 0 ? (
          <p className={styles.emptyNote}>Chưa có quan hệ nào</p>
        ) : (
          <ul className={styles.nodeList}>
            {items.map((rel) => {
              const otherId = side === 'in' ? rel.from_skill_id : rel.to_skill_id;
              const otherName = (side === 'in' ? rel.from_skill_name : rel.to_skill_name) ?? `#${otherId}`;
              const busy = busyKey === relKey(rel);
              return (
                <li key={relKey(rel)} className={`${styles.node} ${TYPE_CLASS[rel.relation_type] ?? ''}`} aria-busy={busy}>
                  <button
                    type="button"
                    className={styles.nodeName}
                    onClick={() => onSelectSkill({ skill_id: otherId, skill: otherName })}
                    title="Xem sơ đồ quan hệ của kỹ năng này"
                  >
                    {otherName}
                  </button>
                  <div className={styles.nodeActions}>
                    <select
                      className={styles.typeSelect}
                      value={rel.relation_type}
                      disabled={busy}
                      onChange={(e) => handleUpdateType(rel, e.target.value)}
                      aria-label={`Loại quan hệ với ${otherName}`}
                    >
                      {RELATION_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className={styles.removeBtn}
                      disabled={busy}
                      onClick={() => handleDelete(rel, otherName)}
                      aria-label={`Xóa quan hệ với ${otherName}`}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M6 6l12 12M18 6 6 18" />
                      </svg>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    );
  }

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-relation-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <span className={styles.eyebrow}>Sơ đồ quan hệ kỹ năng</span>
            <h2 id="skill-relation-title" className={styles.title}>
              {skill.skill}
            </h2>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Đóng">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        {/* Tạo quan hệ mới */}
        <form className={styles.composer} onSubmit={handleCreate}>
          <div className={styles.segmented} role="radiogroup" aria-label="Hướng quan hệ">
            {DIRECTIONS.map((d) => (
              <button
                key={d.value}
                type="button"
                role="radio"
                aria-checked={direction === d.value}
                className={direction === d.value ? styles.segmentActive : styles.segment}
                onClick={() => setDirection(d.value)}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className={styles.composerRow}>
            <div className={styles.combo} ref={comboRef}>
              <label className={styles.fieldLabel} htmlFor="relation-target">
                {direction === 'outgoing' ? `${skill.skill} → kỹ năng` : `Kỹ năng → ${skill.skill}`}
              </label>
              <input
                id="relation-target"
                className={styles.input}
                placeholder="Tìm kỹ năng…"
                autoComplete="off"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setTarget(null);
                  setListOpen(true);
                }}
                onFocus={() => setListOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && listOpen && !target && suggestions[0]) {
                    e.preventDefault();
                    pickTarget(suggestions[0]);
                  }
                }}
                role="combobox"
                aria-expanded={listOpen}
                aria-controls="relation-target-list"
              />
              {listOpen && (
                <ul id="relation-target-list" className={styles.suggestions} role="listbox">
                  {searching ? (
                    <li className={styles.suggestionEmpty}>Đang tìm…</li>
                  ) : suggestions.length === 0 ? (
                    <li className={styles.suggestionEmpty}>Không có kỹ năng phù hợp</li>
                  ) : (
                    suggestions.map((s) => (
                      <li
                        key={s.skill_id}
                        role="option"
                        aria-selected={target?.skill_id === s.skill_id}
                        className={styles.suggestion}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          pickTarget(s);
                        }}
                      >
                        {s.skill}
                      </li>
                    ))
                  )}
                </ul>
              )}
            </div>

            <div className={styles.typeField}>
              <label className={styles.fieldLabel} htmlFor="relation-type">
                Loại
              </label>
              <select
                id="relation-type"
                className={styles.input}
                value={relationType}
                onChange={(e) => setRelationType(e.target.value)}
              >
                {RELATION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className={styles.primaryBtn} disabled={creating || !target}>
              {creating ? 'Đang tạo…' : 'Tạo quan hệ'}
            </button>
          </div>
        </form>

        {error && (
          <div className={styles.error} role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setError('')} aria-label="Ẩn thông báo">
              ✕
            </button>
          </div>
        )}

        {/* Sơ đồ 3 cột */}
        <div className={styles.board}>
          {renderColumn('Học trước', 'Cần nắm trước khi học', prerequisites, 'in')}

          <div className={styles.center}>
            <span className={styles.flow} aria-hidden="true" />
            <div className={styles.centerNode}>{skill.skill}</div>
            <span className={styles.flow} aria-hidden="true" />
          </div>

          {renderColumn('Mở ra', 'Có thể học tiếp sau đó', unlocks, 'out')}
        </div>

        <footer className={styles.legend}>
          {RELATION_TYPES.map((t) => (
            <span key={t.value} className={`${styles.legendItem} ${TYPE_CLASS[t.value]}`}>
              <i className={styles.legendSwatch} aria-hidden="true" />
              {t.label}
            </span>
          ))}
          <span className={styles.legendHint}>Bấm tên kỹ năng để chuyển sang sơ đồ của nó</span>
        </footer>
      </div>
    </div>
  );
}
