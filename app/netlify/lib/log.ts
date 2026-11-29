// Server logging without guest personal data (docs/05 A10, public-records-and-privacy).
// Owner: backend-developer · Requirements: N2
export type Logger = (event: string, meta?: Record<string, string | number | boolean | undefined>) => void;

export const serverLog: Logger = (event, meta) => {
  // Only event names, IDs, status codes and error class names. Never names, emails or free text.
  console.error(JSON.stringify({ event, ...meta }));
};

export function errorName(err: unknown): string {
  return err instanceof Error ? err.name : typeof err;
}
