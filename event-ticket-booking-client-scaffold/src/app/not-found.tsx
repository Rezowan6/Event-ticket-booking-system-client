import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6 py-16">
      <div className="max-w-md text-center">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-brand">404 · Not found</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground">
          This page is not here.
        </h1>
        <p className="mt-4 text-sm leading-7 text-muted">
          The page may have moved, or the address may be incorrect.
        </p>
        <Link
          className="mt-8 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-brand-foreground transition hover:opacity-90"
          href="/"
        >
          Return to home
        </Link>
      </div>
    </main>
  );
}
