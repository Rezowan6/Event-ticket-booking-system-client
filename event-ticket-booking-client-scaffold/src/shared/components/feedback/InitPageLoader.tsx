import { PageLoader } from './PageLoader';

export function InitPageLoader() {
  return (
    <main className="bg-background grid min-h-screen place-items-center px-6">
      <PageLoader label="Preparing your account..." />
    </main>
  );
}
