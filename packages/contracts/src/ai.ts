import { z } from 'zod';
import { route } from './route';

/**
 * Whether Rx's model answers (admin only; the connector's `check_ai`). One tiny structured call with the settings a
 * graded check uses (low effort, short timeout); the result is kept for a minute so the probe never costs much.
 * `code` is a typed AI failure (`AI_REJECTED`, `AI_TIMEOUT`, …) when it did not answer. `embed` says the same of
 * search's embedding model; `ok` stays about the answering model alone.
 */
export const AiProbeResponse = z.object({
  configured: z.boolean(),
  ok: z.boolean(),
  code: z.string().nullable(),
  model: z.string().nullable(),
  latencyMs: z.number().int().nonnegative().nullable(),
  checkedAt: z.iso.datetime(),
  /** Search's embedding model, probed in the same call (one tiny passage); absent from servers older than search. */
  embed: z
    .object({ ok: z.boolean(), code: z.string().nullable(), model: z.string().nullable(), latencyMs: z.number().int().nonnegative().nullable() })
    .optional(),
});
export type AiProbeResponse = z.infer<typeof AiProbeResponse>;

export const aiRoutes = {
  probe: route({ method: 'GET', path: '/v1/admin/ai/probe', response: AiProbeResponse, admin: true }),
} as const;
