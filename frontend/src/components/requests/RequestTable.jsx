import { Eye, UserPlus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { TableSkeleton } from '@/components/common/Loader';
import { formatDate, formatRequestCode, getInitials, STATUSES } from '@/utils/formatters';

export function RequestTable({
  requests = [],
  loading = false,
  showAssignee = true,
  isAdmin = false,
  compact = false,
  onView,
  onAssign,
  emptyTitle = 'No service requests found',
  emptyDescription = 'Try adjusting your filters or create a new request.',
  emptyAction = null,
}) {
  const columnCount =
    (compact ? 4 : 6) + (showAssignee ? 1 : 0);

  if (loading) {
    return <TableSkeleton rows={5} columns={columnCount} />;
  }

  if (!requests.length) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {!compact && (
            <TableHead className="w-[100px]">ID</TableHead>
          )}
          <TableHead>Title</TableHead>
          <TableHead className="w-[90px]">Priority</TableHead>
          <TableHead className="w-[120px]">Status</TableHead>
          {showAssignee && (
            <TableHead className="w-[155px]">Assigned</TableHead>
          )}
          {!compact && (
            <TableHead className="w-[105px]">Created</TableHead>
          )}
          <TableHead className="w-[96px] text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((req) => {
          const canAssign =
            isAdmin &&
            req.status !== STATUSES.COMPLETED &&
            req.status !== STATUSES.CANCELLED;

          return (
            <TableRow key={req._id}>
              {!compact && (
                <TableCell className="truncate font-mono text-xs font-medium text-muted-foreground">
                  {formatRequestCode(req._id)}
                </TableCell>
              )}
              <TableCell className="min-w-0">
                <button
                  type="button"
                  onClick={() => onView?.(req)}
                  className="block w-full truncate text-left font-medium text-foreground transition-colors hover:text-primary"
                  title={req.title}
                >
                  {req.title}
                </button>
                {compact && (
                  <span className="mt-0.5 block font-mono text-[11px] text-muted-foreground">
                    {formatRequestCode(req._id)} · {formatDate(req.createdAt)}
                  </span>
                )}
              </TableCell>
              <TableCell>
                <PriorityBadge priority={req.priority} />
              </TableCell>
              <TableCell>
                <StatusBadge status={req.status} />
              </TableCell>
              {showAssignee && (
                <TableCell className="min-w-0">
                  {req.assignedTo ? (
                    <div className="flex min-w-0 items-center gap-2" title={req.assignedTo.name}>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                        {getInitials(req.assignedTo.name)}
                      </span>
                      <span className="truncate text-sm text-foreground">
                        {req.assignedTo.name}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs italic text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
              )}
              {!compact && (
                <TableCell className="truncate text-xs text-muted-foreground">
                  {formatDate(req.createdAt)}
                </TableCell>
              )}
              <TableCell className="text-right">
                <div className="inline-flex items-center justify-end gap-1">
                  {canAssign && onAssign && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => onAssign(req)}
                      title={req.assignedTo ? 'Reassign employee' : 'Assign employee'}
                      aria-label={req.assignedTo ? 'Reassign employee' : 'Assign employee'}
                    >
                      <UserPlus className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onView?.(req)}
                    title="View details"
                    aria-label="View details"
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
