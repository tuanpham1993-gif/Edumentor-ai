import { Handle, Position } from '@xyflow/react';
import { PROGRESS_STATES, REVIEWABLE_STATES, STATE_META, formatHours } from '../labels.js';
import SkillReviewBadge from '../../review/components/SkillReviewBadge.jsx';
import styles from '../styles/PathGraph2.module.css';

// One skill in the AI v2 graph. Colour = learning state, gold ring = final target.
// Đã biết / Đang học / Hoàn thành: green border + status text; Hoàn thành also gets a green tick.
export default function StateSkillNode({ data }) {
  const meta = STATE_META[data.state] ?? STATE_META.locked;
  const progress = PROGRESS_STATES.has(data.state);
  const hoursText = formatHours(data.estimatedHours);
  const className = [
    styles.node,
    styles[`state_${data.state}`],
    data.isTarget && styles.target,
    progress && styles.progress,
    data.selected && styles.selected,
  ].filter(Boolean).join(' ');

  return (
    <div className={className} title={meta.hint}>
      <Handle type="target" position={Position.Left} isConnectable={false} className={styles.handle} />
      {data.isTarget && <span className={styles.targetFlag} aria-label="Mục tiêu">★ Mục tiêu</span>}
      {/* Review badge (module 09, Tuấn): every skill that is not locked (REVIEWABLE_STATES); hides itself outside
          <SkillReviewProvider> (e.g. on the preview page) or when there is nothing to review. */}
      {data.state === 'completed' && <span className={styles.doneTick} aria-label="Đã hoàn thành">✓</span>}
      {REVIEWABLE_STATES.has(data.state) && (
        <span className={styles.reviewSlot}>
          <SkillReviewBadge skillId={data.skillId} skillName={data.skillName} />
        </span>
      )}
      <span className={styles.nodeName}>{data.skillName}</span>
      {hoursText !== null && (
        <span className={styles.nodeEstimate} title={`Estimate ${hoursText} hours`}>
          estimate {hoursText} hours
        </span>
      )}
      <span className={progress ? `${styles.nodeState} ${styles.statusPill}` : styles.nodeState}>
        <i className={styles.dot} aria-hidden="true" />
        {meta.label}
      </span>
      <Handle type="source" position={Position.Right} isConnectable={false} className={styles.handle} />
    </div>
  );
}
