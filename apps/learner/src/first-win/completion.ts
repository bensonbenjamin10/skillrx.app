import type { CompletionResponse } from '@skillrx/contracts';
import { forgetOnSignOut } from '../session/signedOut';

/**
 * The server's answer to the doctor's last Finish, handed from the reader to the first win so it shows at once.
 * The first win asks the server again (a repeat Finish changes nothing) when it is opened without it.
 */
let last: { slug: string; result: CompletionResponse } | null = null;
forgetOnSignOut(() => {
  last = null;
});

export const rememberCompletion = (slug: string, result: CompletionResponse): void => {
  last = { slug, result };
};
export const recalledCompletion = (slug: string): CompletionResponse | null => (last?.slug === slug ? last.result : null);
