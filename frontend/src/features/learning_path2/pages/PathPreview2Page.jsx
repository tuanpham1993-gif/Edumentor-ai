import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

import CreatePathModal from '../components/CreatePathModal.jsx';
import PathGraph2 from '../components/PathGraph2.jsx';
import ProfileView, { fromNormalized } from '../components/ProfileView.jsx';
import LearningPathFeedbackModal from '../../learning_path/components/LearningPathDisagreeFeedback';
import { confirmLearningPath2, generateLearningPath2 } from '../../../api/learningPaths.api.js';
import { buildClarifiedRequest, isChoiceQuestion, mergeAnswers } from '../clarification.js';
import { STATE_META } from '../labels.js';
import styles from '../styles/PathPages2.module.css';

// location.state (set by CreatePathModal, kept in history so a reload shows the same preview):
//   preview      response of /generate_ai_2
//   baseRequest  G1 request exactly as the learner first submitted it (never modified)
//   form         the modal's form state, to reopen "Sửa mục tiêu" prefilled
//   clarified    [{field, question, answer}] answers given in earlier clarification rounds
export default function PathPreview2Page() {
  const location = useLocation();
  const navigate = useNavigate();
  const [preview, setPreview] = useState(location.state?.preview ?? null);
  const baseRequest = location.state?.baseRequest ?? location.state?.request ?? null;
  const clarified = location.state?.clarified ?? [];
  const [answers, setAnswers] = useState({});           // question index -> chosen option
  const [showEdit, setShowEdit] = useState(false);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('graph');
  const [busy, setBusy] = useState('');          // '' | 'regenerate' | 'save'
  const [error, setError] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);

  // Re-generation and "Sửa mục tiêu" navigate to this same page with new state: take it.
  useEffect(() => {
    setPreview(location.state?.preview ?? null);
    setAnswers({});
    setSelected(null);
    setTab('graph');
    setShowEdit(false);
  }, [location.key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!preview) {
    return (
      <main className={styles.page}>
        <div className={styles.errorBox}>
          <p>Chưa có lộ trình để xem. Hãy tạo lộ trình trước.</p>
          <Link className="btn btn-primary" to="/me/my-learning-path">Về Lộ trình của tôi</Link>
        </div>
      </main>
    );
  }

  const canSave = preview.nodes.length > 0;
  const questions = preview.clarification_required ?? [];
  const choiceQuestions = questions.filter(isChoiceQuestion);
  const openQuestions = questions.filter((q) => !isChoiceQuestion(q));
  // AI could not build a path and asked nothing answerable with a click: the goal is too vague.
  const goalUnclear = !canSave && choiceQuestions.length === 0;
  const stats = preview.stats;
  const title = baseRequest?.original_query ?? preview.original_query;

  // Stateless re-generation: original input + all answers so far -> one fresh request.
  async function regenerate() {
    const picked = questions
      .map((q, i) => (isChoiceQuestion(q) && answers[i]
        ? { field: q.field, question: q.question, answer: answers[i] } : null))
      .filter(Boolean);
    if (!picked.length || !baseRequest) return;
    const nextClarified = mergeAnswers(clarified, picked);
    setBusy('regenerate');
    setError('');
    try {
      const next = await generateLearningPath2(buildClarifiedRequest(baseRequest, nextClarified));
      navigate(location.pathname, {
        replace: true,
        state: { ...location.state, preview: next, baseRequest, clarified: nextClarified },
      });
    } catch {
      setError('Không tạo lại được lộ trình. Vui lòng thử lại.');
    } finally {
      setBusy('');
    }
  }

  async function save() {
    setBusy('save');
    setError('');
    try {
      const res = await confirmLearningPath2(preview, true);
      navigate(`/me/my-learning-path/details/${res.record_id}`, { replace: true });
    } catch (err) {
      const d = err.response?.data?.detail;
      setError(typeof d === 'string' ? d : 'Không lưu được lộ trình. Vui lòng thử lại.');
    } finally {
      setBusy('');
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.previewHero}>
        <div className={styles.previewHeroText}>
          <span className={styles.eyebrow}>Bản xem trước · chưa lưu</span>
          <h1>{title}</h1>
          {clarified.length > 0 && (
            <p className={styles.clarifiedNote}>
              Bạn đã chọn: {clarified.map((a) => a.answer).join(' · ')}
            </p>
          )}
          <div className={styles.tagRow}>
            <span className={styles.tag}>{preview.goal_type === 'project' ? '🛠 Dự án' : '🎓 Nghề nghiệp'}</span>
            {preview.role && <span className={styles.tagAccent}>Vị trí: {preview.role.role_name}</span>}
            {preview.retrieval_status === 'incomplete' && <span className={styles.tagWarn}>Đồ thị bị rút gọn</span>}
          </div>
        </div>
        {canSave && (
          <div className={styles.statGrid}>
            <div><strong>{stats.remaining_to_learn}</strong><span>kỹ năng cần học</span></div>
            <div><strong>{stats.eligible_now}</strong><span>học được ngay</span></div>
            <div><strong>{(stats.known ?? 0) + (stats.completed ?? 0)}</strong><span>đã biết / hoàn thành</span></div>
            <div><strong>{stats.learning ?? 0}</strong><span>đang học</span></div>
          </div>
        )}
      </header>

      {(questions.length > 0 || goalUnclear) && (
        <section className={styles.clarify} aria-labelledby="lp2-clarify">
          <h2 id="lp2-clarify">🤔 AI cần bạn làm rõ thêm</h2>

          {/* Multiple choice: pick one option per question, then re-generate. */}
          {questions.map((q, i) => isChoiceQuestion(q) && (
            <div key={`${q.field}-${i}`} className={styles.question}>
              <p>{q.question}</p>
              <div className={styles.optionRow} role="radiogroup" aria-label={q.question}>
                {q.options.map((o) => (
                  <button key={o} type="button" role="radio" aria-checked={answers[i] === o}
                    className={answers[i] === o ? styles.optionActive : styles.option}
                    onClick={() => setAnswers((prev) => ({ ...prev, [i]: o }))}>{o}</button>
                ))}
              </div>
            </div>
          ))}

          {/* Open question (options = null): the goal itself is ambiguous. Show it only;
              the learner answers by rewriting the goal (no free-text box). */}
          {openQuestions.map((q, i) => (
            <div key={`open-${q.field}-${i}`} className={styles.question}>
              <p>{q.question}</p>
            </div>
          ))}
          {goalUnclear && (
            <p className={styles.muted}>
              {questions.length === 0 && 'AI chưa đủ thông tin để dựng lộ trình từ mô tả này. '}
              Hãy sửa mục tiêu và nêu rõ hơn vị trí công việc hoặc công nghệ bạn muốn học.
            </p>
          )}

          <div className={styles.clarifyActions}>
            {canSave && <span className={styles.muted}>Bạn vẫn có thể lưu lộ trình hiện tại.</span>}
            {(openQuestions.length > 0 || goalUnclear) && (
              <button type="button" className="btn btn-soft" disabled={busy !== ''}
                onClick={() => setShowEdit(true)}>Sửa mục tiêu</button>
            )}
            {choiceQuestions.length > 0 && (
              <button type="button" className="btn btn-primary" onClick={regenerate}
                disabled={busy !== '' || !questions.some((q, i) => isChoiceQuestion(q) && answers[i])}>
                {busy === 'regenerate' ? 'Đang tạo lại…' : 'Trả lời & tạo lại'}
              </button>
            )}
          </div>
        </section>
      )}

      {canSave && (
        <>
          <div className={styles.targetStrip}>
            <span>Kỹ năng đích:</span>
            {preview.targets.map((t) => (
              <span key={t.skill_id} className={styles.targetChip}>
                {t.skill_name}<small>{t.source === 'role' ? 'vị trí' : 'công nghệ'}</small>
              </span>
            ))}
          </div>

          <nav className={styles.tabs} role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'graph'} onClick={() => setTab('graph')}
              className={tab === 'graph' ? styles.tabActive : ''}>Đồ thị kỹ năng</button>
            <button type="button" role="tab" aria-selected={tab === 'profile'} onClick={() => setTab('profile')}
              className={tab === 'profile' ? styles.tabActive : ''}>AI hiểu về bạn</button>
          </nav>

          {tab === 'graph' ? (
            <div className={styles.graphLayout}>
              <PathGraph2 graph={preview} selectedId={selected?.skillId} onSelect={setSelected} height={600} />
              <aside className={styles.sidePanel}>
                {selected ? (
                  <>
                    <span className={styles.eyebrow}>{STATE_META[selected.state]?.label}</span>
                    <h3>{selected.skillName}</h3>
                    <p className={styles.muted}>{STATE_META[selected.state]?.hint}</p>
                    {selected.isTarget && <p className={styles.tagAccent}>★ Kỹ năng đích của lộ trình</p>}
                  </>
                ) : (
                  <>
                    <h3>Cách đọc đồ thị</h3>
                    <p className={styles.muted}>Học từ trái sang phải. Ô <b>Học ngay</b> là điểm bắt đầu;
                      ô <b>Đã biết</b> là kỹ năng AI ghi nhận từ mô tả và hồ sơ của bạn.</p>
                    <p className={styles.muted}>Bấm vào một kỹ năng để xem chi tiết.</p>
                  </>
                )}
                {preview.warnings.length > 0 && (
                  <details className={styles.warnings}>
                    <summary>Ghi chú kỹ thuật ({preview.warnings.length})</summary>
                    <ul>{preview.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
                  </details>
                )}
              </aside>
            </div>
          ) : (
            <ProfileView view={fromNormalized(preview.profile, preview.role)} />
          )}
        </>
      )}

      {error && <p className={styles.errorInline} role="alert">{error}</p>}

      <footer className={styles.stickyFooter}>
        <button type="button" className="btn btn-soft" disabled={busy !== ''}
          onClick={() => setShowFeedback(true)}>Không phù hợp</button>
        <button type="button" className="btn btn-primary" disabled={!canSave || busy !== ''} onClick={save}>
          {busy === 'save' ? 'Đang lưu…' : 'Lưu lộ trình'}
        </button>
      </footer>

      {showEdit && (
        <CreatePathModal onClose={() => setShowEdit(false)} initialForm={location.state?.form}
          initialQuery={baseRequest?.original_query ?? ''} />
      )}

      {showFeedback && <LearningPathFeedbackModal onClose={() => navigate('/me/my-learning-path')} />}
    </main>
  );
}
