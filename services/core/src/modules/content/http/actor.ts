import { currentTraceId } from '../../../platform/trace';
import type { Actor } from '../domain/model';

/** The admin acting, and the request's trace id, for the audit row. */
export const actorOf = (doctorId: string): Actor => ({ doctorId, traceId: currentTraceId() });
