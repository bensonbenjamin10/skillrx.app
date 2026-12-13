import type { AskDemoBody, PublicPathPreview, PublicPlansResponse, PublicPreviewParams } from '@skillrx/contracts';
import type { DemoReply } from './demo-reply';

/** A visitor's choice the API refused (VALIDATION_FAILED): theirs, not an outage. */
export const REFUSED = 'refused' as const;

/**
 * What the home page reads from the API, as one port (ADR-0020). The page never calls fetch itself: `apiSource` is
 * the adapter over @skillrx/api-client, and tests hand the page a fake. Every read can fail; the page then renders
 * the section's own fallback and never a blank or a stack trace.
 *
 * The Ask Rx demo is the one write: never cached, sent with the site's key on its own client (ADR-0021).
 */
export interface PublicSource {
  plans(): Promise<PublicPlansResponse | null>;
  /** The default plan. Null when the API cannot give one (or the last one is too old): the card falls back to the example. */
  pathPreview(): Promise<PublicPathPreview | null>;
  /** The plan for a visitor's choice; REFUSED when the catalogue does not offer it; null when the API cannot answer. */
  pathPreviewFor(choice: PublicPreviewParams): Promise<PublicPathPreview | typeof REFUSED | null>;
  /** A visitor's question about the demo paragraph. Never throws: a failure is `unavailable`. */
  askDemo(body: AskDemoBody): Promise<DemoReply>;
}

/** The free daily reading, or null when the API is down or the server gives none: pages then word it without a number. */
export const freeMinutesOf = (plans: PublicPlansResponse | null): number | null =>
  plans && plans.freeMinutesPerDay > 0 ? plans.freeMinutesPerDay : null;
