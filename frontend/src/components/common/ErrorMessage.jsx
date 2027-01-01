import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ErrorMessage({
  title = 'Something went wrong',
  message = 'Unable to load data. Please try again.',
  onRetry,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50/80 p-4 text-red-900 sm:flex-row sm:items-center',
        className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div>
          {title && <p className="text-sm font-semibold">{title}</p>}
          <p className="text-sm text-red-800">{message}</p>
        </div>
      </div>
      {onRetry && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          className="border-red-200 bg-white text-red-700 hover:bg-red-100/70"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      )}
    </div>
  );
}
