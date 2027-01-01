import { useEffect, useState } from 'react';
import { Calendar, Clock, Loader2, User, UserPlus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PriorityBadge } from '@/components/common/PriorityBadge';
import {
  ALLOWED_STATUS_TRANSITIONS,
  STATUS_LABELS,
  STATUSES,
  formatDateTime,
  formatRequestCode,
  extractErrorMessage,
} from '@/utils/formatters';

export function RequestDetailModal({
  open,
  onOpenChange,
  request,
  isAdmin = false,
  onUpdateStatus,
  onOpenAssign,
}) {
  const [nextStatus, setNextStatus] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const allowedTransitions = request
    ? ALLOWED_STATUS_TRANSITIONS[request.status] || []
    : [];

  useEffect(() => {
    if (open && request) {
      const transitions = ALLOWED_STATUS_TRANSITIONS[request.status] || [];
      setNextStatus(transitions[0] || '');
      setError('');
    }
  }, [open, request]);

  if (!request) return null;

  const canAssign =
    isAdmin &&
    request.status !== STATUSES.COMPLETED &&
    request.status !== STATUSES.CANCELLED;

  const handleStatusSave = async () => {
    if (!nextStatus) return;
    setError('');
    setSubmitting(true);
    try {
      await onUpdateStatus(request._id, nextStatus);
      onOpenChange(false);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update status.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-semibold text-muted-foreground">
              {formatRequestCode(request._id)}
            </span>
            <StatusBadge status={request.status} />
            <PriorityBadge priority={request.priority} />
          </div>
          <DialogTitle className="text-xl leading-snug">{request.title}</DialogTitle>
          <DialogDescription>Service request details and workflow actions.</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Description
            </p>
            <div className="rounded-md border border-border bg-slate-50/70 p-3.5 text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {request.description}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Assigned Employee</p>
                {request.assignedTo ? (
                  <p className="text-sm font-medium text-foreground">
                    {request.assignedTo.name}
                    <span className="block text-xs font-normal text-muted-foreground">
                      {request.assignedTo.email}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm italic text-muted-foreground">Unassigned</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <User className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Created By</p>
                <p className="text-sm font-medium text-foreground">
                  {request.createdBy?.name || 'Administrator'}
                  {request.createdBy?.email && (
                    <span className="block text-xs font-normal text-muted-foreground">
                      {request.createdBy.email}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Calendar className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Created At</p>
                <p className="text-sm text-foreground">{formatDateTime(request.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs font-medium text-muted-foreground">Last Updated</p>
                <p className="text-sm text-foreground">{formatDateTime(request.updatedAt)}</p>
              </div>
            </div>
          </div>

          <Separator />

          {/* Status transition section */}
          <div className="space-y-3">
            {error && (
              <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            {allowedTransitions.length > 0 ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="update-status-select">Update Status</Label>
                  <Select
                    value={nextStatus}
                    onValueChange={setNextStatus}
                    disabled={submitting}
                  >
                    <SelectTrigger id="update-status-select">
                      <SelectValue placeholder="Select next status" />
                    </SelectTrigger>
                    <SelectContent>
                      {allowedTransitions.map((statusValue) => (
                        <SelectItem key={statusValue} value={statusValue}>
                          {STATUS_LABELS[statusValue]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  type="button"
                  onClick={handleStatusSave}
                  disabled={submitting || !nextStatus}
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Update Status
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                This request is in a terminal state (
                <span className="font-medium text-foreground">
                  {STATUS_LABELS[request.status]}
                </span>
                ) and cannot be transitioned further.
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          {canAssign && onOpenAssign && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onOpenChange(false);
                onOpenAssign(request);
              }}
              className="sm:mr-auto"
            >
              <UserPlus className="h-4 w-4" />
              {request.assignedTo ? 'Reassign Employee' : 'Assign Employee'}
            </Button>
          )}
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
