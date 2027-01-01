import { Badge } from '@/components/ui/badge';
import { PRIORITY_LABELS } from '@/utils/formatters';
import { cn } from '@/lib/utils';

const PRIORITY_STYLES = {
  LOW: {
    variant: 'neutral',
    bar: 'text-slate-600',
  },
  MEDIUM: {
    variant: 'warning',
    bar: 'text-amber-700',
  },
  HIGH: {
    variant: 'destructive',
    bar: 'text-red-700',
  },
};

export function PriorityBadge({ priority, className }) {
  const config = PRIORITY_STYLES[priority] || PRIORITY_STYLES.MEDIUM;
  const label = PRIORITY_LABELS[priority] || priority;

  return (
    <Badge variant={config.variant} className={cn('font-medium', className)}>
      {label}
    </Badge>
  );
}
