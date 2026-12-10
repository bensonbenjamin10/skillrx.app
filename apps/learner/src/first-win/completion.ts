import type { CompletionResponse } from '@skillrx/contracts';
import { forgetOnSignOut } from '../session/signedOut';

/**
 * The server's answer to the doctor's last Finish, handed from the reader to the first win so it shows at once.
 * Opened without it (a reload), the first win reads the topic's summary from the server; it never finishes anything.
 */
let last: { slug: string; result: CompletionResponse } | null = null;
forgetOnSignOut(() => {
  last = null;
});

export const rememberCompletion = (slug: string, result: CompletionResponse): void => {
  last = { slug, result };
};
export const recalledCompletion = (slug: string): CompletionResponse | null => (last?.slug === slug ? last.result : null);
