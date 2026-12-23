export default function Loading() {
  return (
    <main className="bg-background grid min-h-screen place-items-center px-6" aria-busy="true">
      <div
        className="flex flex-col items-center gap-4 text-center"
        role="status"
        aria-live="polite"
      >
        <span className="border-brand/20 border-t-brand size-10 animate-spin rounded-full border-4" />
        <p className="text-muted text-sm font-medium">Loading page…</p>
      </div>
    </main>
  );
}
