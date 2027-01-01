import { Badge } from '@/components/ui/badge';
import { STATUS_LABELS } from '@/utils/formatters';
import { cn } from '@/lib/utils';

const STATUS_STYLES = {
  PENDING: {
    variant: 'warning',
    dot: 'bg-amber-500',
  },
  IN_PROGRESS: {
    variant: 'info',
    dot: 'bg-sky-500',
  },
  COMPLETED: {
    variant: 'success',
    dot: 'bg-emerald-500',
  },
  CANCELLED: {
    variant: 'neutral',
    dot: 'bg-slate-400',
  },
};

export function StatusBadge({ status, className }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.PENDING;
  const label = STATUS_LABELS[status] || status;

  return (
    <Badge variant={config.variant} className={cn('font-medium', className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
      {label}
    </Badge>
  );
}
