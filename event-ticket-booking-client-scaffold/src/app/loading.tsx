export default function Loading() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6" aria-busy="true">
      <div className="flex flex-col items-center gap-4 text-center" role="status" aria-live="polite">
        <span className="size-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
        <p className="text-sm font-medium text-muted">Loading page…</p>
      </div>
    </main>
  );
}
