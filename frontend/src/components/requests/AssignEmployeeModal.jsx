import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { formatRequestCode, extractErrorMessage } from '@/utils/formatters';

export function AssignEmployeeModal({
  open,
  onOpenChange,
  request,
  employees = [],
  onAssign,
}) {
  const [employeeId, setEmployeeId] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open && request) {
      setEmployeeId(request.assignedTo?._id || '');
      setError('');
    }
  }, [open, request]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!employeeId) {
      setError('Please select an active employee.');
      return;
    }

    setSubmitting(true);
    try {
      await onAssign(request._id, employeeId);
      onOpenChange(false);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to assign employee.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>
            {request?.assignedTo ? 'Reassign Employee' : 'Assign Employee'}
          </DialogTitle>
          <DialogDescription>
            {request
              ? `Select an active employee to handle ${formatRequestCode(request._id)}: "${request.title}".`
              : 'Select an active employee for this service request.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="assign-employee-select">Employee</Label>
            <Select
              value={employeeId}
              onValueChange={(value) => {
                setEmployeeId(value);
                if (error) setError('');
              }}
              disabled={submitting}
            >
              <SelectTrigger id="assign-employee-select">
                <SelectValue placeholder="Choose an active employee" />
              </SelectTrigger>
              <SelectContent>
                {employees.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    No active employees available.
                  </div>
                ) : (
                  employees.map((emp) => (
                    <SelectItem key={emp._id} value={emp._id}>
                      {emp.name} ({emp.email})
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || employees.length === 0}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Assign Employee
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
