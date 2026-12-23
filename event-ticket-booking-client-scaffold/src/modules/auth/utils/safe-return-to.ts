export function getSafeReturnTo(candidate: string | null | undefined, fallback = '/'): string {
  if (
    !candidate ||
    !candidate.startsWith('/') ||
    candidate.startsWith('//') ||
    candidate.includes('\\')
  ) {
    return fallback;
  }

  try {
    const base = 'https://event-booking.invalid';
    const parsed = new URL(candidate, base);

    if (parsed.origin !== base) {
      return fallback;
    }

    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}
