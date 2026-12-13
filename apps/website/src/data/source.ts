import type { PublicPlansResponse } from '@skillrx/contracts';

/**
 * What the home page reads from the API, as one port (ADR-0020). The page never calls fetch itself: `apiSource` is
 * the adapter over @skillrx/api-client, and tests hand the page a fake. Every read can fail; the page then renders
 * the section's own fallback and never a blank or a stack trace.
 *
 * The plan preview and the capped Ask Rx demo join this port when their public routes are on main (thread "Build Rx,
 * Search and Saved server side"). Until then the hero shows the labelled example and the demo the stored answer.
 */
export interface PublicSource {
  plans(): Promise<PublicPlansResponse | null>;
}
