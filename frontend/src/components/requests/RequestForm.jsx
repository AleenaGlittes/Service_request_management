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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PRIORITIES, PRIORITY_LABELS, extractErrorMessage } from '@/utils/formatters';

const INITIAL_FORM = {
  title: '',
  description: '',
  priority: PRIORITIES.MEDIUM,
  assignedTo: 'UNASSIGNED',
};

export function RequestForm({ open, onOpenChange, employees = [], onSubmit }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(INITIAL_FORM);
      setErrors({});
      setSubmitError('');
    }
  }, [open]);

  const validate = () => {
    const nextErrors = {};
    const title = form.title.trim();
    const description = form.description.trim();

    if (!title) {
      nextErrors.title = 'Request title is required.';
    } else if (title.length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    } else if (title.length > 150) {
      nextErrors.title = 'Title cannot exceed 150 characters.';
    }

    if (!description) {
      nextErrors.description = 'Description is required.';
    } else if (description.length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    } else if (description.length > 2000) {
      nextErrors.description = 'Description cannot exceed 2000 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        assignedTo: form.assignedTo === 'UNASSIGNED' ? null : form.assignedTo,
      });
      onOpenChange(false);
    } catch (error) {
      setSubmitError(extractErrorMessage(error, 'Failed to create service request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle>Create Service Request</DialogTitle>
          <DialogDescription>
            Log a new internal service request and optionally assign it to an active employee.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {submitError && (
            <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {submitError}
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="req-title">
              Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="req-title"
              value={form.title}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, title: e.target.value }));
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="e.g. VPN access not working for remote staff"
              maxLength={150}
              disabled={submitting}
            />
            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="req-description">
              Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="req-description"
              value={form.description}
              onChange={(e) => {
                setForm((prev) => ({ ...prev, description: e.target.value }));
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              placeholder="Describe the issue, affected system, and any helpful context..."
              rows={4}
              maxLength={2000}
              disabled={submitting}
            />
            {errors.description && (
              <p className="text-xs text-red-600">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="req-priority">Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(value) => setForm((prev) => ({ ...prev, priority: value }))}
                disabled={submitting}
              >
                <SelectTrigger id="req-priority">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(PRIORITIES).map((item) => (
                    <SelectItem key={item} value={item}>
                      {PRIORITY_LABELS[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="req-assignee">Assign To (Optional)</Label>
              <Select
                value={form.assignedTo}
                onValueChange={(value) => setForm((prev) => ({ ...prev, assignedTo: value }))}
                disabled={submitting}
              >
                <SelectTrigger id="req-assignee">
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UNASSIGNED">Leave unassigned</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp._id} value={emp._id}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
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
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Request
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
