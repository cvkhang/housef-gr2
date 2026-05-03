import { BRANCH_LABELS } from '../../lib/constants';

const BRANCH_STYLES = {
  NORTH: {
    dot: 'bg-outline',
    container: 'bg-surface-container text-on-surface-variant border-outline-variant/10',
  },
  CENTRAL: {
    dot: 'bg-on-surface-variant',
    container: 'bg-surface-container-high text-on-surface border-outline-variant/20',
  },
  SOUTH: {
    dot: 'bg-primary/70',
    container: 'bg-primary/5 text-primary border-primary/10',
  },
};

export default function BranchBadge({ branch, className = '' }) {
  if (!branch) return null;

  const styles = BRANCH_STYLES[branch] || {
    dot: 'bg-on-surface-variant',
    container: 'bg-surface-container-high text-on-surface-variant border-outline-variant/10',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest border ${styles.container} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${styles.dot}`} />
      {BRANCH_LABELS[branch] || branch}
    </span>
  );
}
