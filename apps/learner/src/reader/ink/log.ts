/** Android's and iOS's log line for JavaScript (`ReactNativeJS` in logcat), bound by React Native in every build. */
type NativeLog = (message: string, level: number) => void;
const WARN = 2;

/** A typed code's detail: counts, codes and error names only, never her ink, words or ids of what she wrote. */
export type LogDetail = string | number | Readonly<Record<string, string | number | boolean | null | undefined>>;

/** One log line: the code, then its detail. */
export const logLine = (code: string, detail?: LogDetail): string =>
  detail === undefined || detail === '' ? code : `${code} ${typeof detail === 'object' ? JSON.stringify(detail) : String(detail)}`;

const dev = (): boolean => typeof __DEV__ !== 'undefined' && __DEV__;

/**
 * Logs a typed code (the reader's `READER_*`, CLAUDE.md §3 rule 8) so a device test sees it in a release build too
 * (R1-167 device check: none showed in the release build's logcat). In development it is `console.warn` (the dev
 * overlay shows it); in a release build it is written straight to the platform's log as a warning, whatever has
 * become of `console`.
 */
export function logCode(code: string, detail?: LogDetail): void {
  const line = logLine(code, detail);
  const native = (globalThis as { nativeLoggingHook?: NativeLog }).nativeLoggingHook;
  if (!dev() && typeof native === 'function') native(line, WARN);
  else console.warn(line);
}
