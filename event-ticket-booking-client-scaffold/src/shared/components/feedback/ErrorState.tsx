import { Button } from '@/shared/components/ui/Button';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="bg-surface flex min-h-60 flex-col items-center justify-center rounded-2xl border border-red-500/20 px-6 py-10 text-center"
    >
      <h3 className="text-foreground text-base font-semibold">{title}</h3>
      <p className="text-muted mt-2 max-w-md text-sm leading-6">{message}</p>

      {onRetry ? (
        <Button className="mt-5" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
