import { currentTraceId } from './trace';

type Level = 'info' | 'warn' | 'error';

/** One JSON line per event, always with the trace id and a typed code (never prose alone). */
function write(level: Level, code: string, msg: string, fields: Record<string, unknown> = {}): void {
  const line = JSON.stringify({ t: new Date().toISOString(), level, code, msg, traceId: currentTraceId(), ...fields });
  if (level === 'error') process.stderr.write(line + '\n');
  else process.stdout.write(line + '\n');
}

export const log = {
  info: (code: string, msg: string, fields?: Record<string, unknown>) => write('info', code, msg, fields),
  warn: (code: string, msg: string, fields?: Record<string, unknown>) => write('warn', code, msg, fields),
  error: (code: string, msg: string, fields?: Record<string, unknown>) => write('error', code, msg, fields),
};
