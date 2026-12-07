'use client';

/** Top-level error boundary — catches unexpected render/runtime failures. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-4 px-4 py-24 text-center" role="alert">
      <p className="text-6xl font-bold">!</p>
      <h1 className="text-xl font-semibold">Something went wrong</h1>
      <p className="max-w-md text-muted-foreground">
        An unexpected error occurred.
        {error.digest ? ` Reference: ${error.digest}` : ''}
      </p>
      <button
        onClick={reset}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}
