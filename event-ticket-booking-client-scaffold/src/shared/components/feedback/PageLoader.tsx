interface PageLoaderProps {
  label?: string;
}

export function PageLoader({ label = 'Loading...' }: PageLoaderProps) {
  return (
    <div role="status" aria-live="polite" className="grid min-h-60 place-items-center">
      <div className="flex flex-col items-center gap-3">
        <span className="border-brand/20 border-t-brand h-8 w-8 animate-spin rounded-full border-4" />
        <span className="text-muted text-sm">{label}</span>
      </div>
    </div>
  );
}
