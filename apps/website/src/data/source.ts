import type { PublicPathPreview, PublicPlansResponse, PublicPreviewParams } from '@skillrx/contracts';

/**
 * What the home page reads from the API, as one port (ADR-0020). The page never calls fetch itself: `apiSource` is
 * the adapter over @skillrx/api-client, and tests hand the page a fake. Every read can fail; the page then renders
 * the section's own fallback and never a blank or a stack trace.
 *
 * The capped Ask Rx demo joins this port when its route is on (thread "Build Rx, Search and Saved server side"); until
 * then the demo shows the stored answer.
 */
export interface PublicSource {
  plans(): Promise<PublicPlansResponse | null>;
  /** The plan for one choice, or the default choice (null). Null when the API cannot give it: the card falls back. */
  pathPreview(choice: PublicPreviewParams | null): Promise<PublicPathPreview | null>;
}

/** The free daily reading, or null when the API is down or the server gives none: pages then word it without a number. */
export const freeMinutesOf = (plans: PublicPlansResponse | null): number | null =>
  plans && plans.freeMinutesPerDay > 0 ? plans.freeMinutesPerDay : null;
