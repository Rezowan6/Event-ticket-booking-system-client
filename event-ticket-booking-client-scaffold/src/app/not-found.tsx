import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="bg-background grid min-h-screen place-items-center px-6 py-16">
      <div className="max-w-md text-center">
        <p className="text-brand text-sm font-bold tracking-[0.2em] uppercase">404 · Not found</p>
        <h1 className="text-foreground mt-4 text-4xl font-semibold tracking-tight">
          This page is not here.
        </h1>
        <p className="text-muted mt-4 text-sm leading-7">
          The page may have moved, or the address may be incorrect.
        </p>
        <Link
          className="bg-brand text-brand-foreground mt-8 inline-flex rounded-xl px-5 py-3 text-sm font-semibold transition hover:opacity-90"
          href="/"
        >
          Return to home
        </Link>
      </div>
    </main>
  );
}
