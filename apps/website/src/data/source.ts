import type { PublicNotes, PublicPathPreview, PublicPlansResponse, PublicPreviewParams, PublicUpdate, PublicUpdates } from '@skillrx/contracts';

/** A visitor's choice the API refused (VALIDATION_FAILED): theirs, not an outage. */
export const REFUSED = 'refused' as const;
/** An update the API does not have: never published, withdrawn, or no such name. */
export const GONE = 'gone' as const;

/**
 * What the site reads from the API, as one port (ADR-0020). A page never calls fetch itself: `apiSource` is the adapter
 * over @skillrx/api-client, and tests hand the page a fake. Every read can fail (null); the page then renders the
 * section's own fallback and never a blank or a stack trace.
 */
export interface PublicSource {
  plans(): Promise<PublicPlansResponse | null>;
  /** The default plan. Null when the API cannot give one (or the last one is too old). */
  pathPreview(): Promise<PublicPathPreview | null>;
  /** The plan for a visitor's choice; REFUSED when the catalogue does not offer it; null when the API cannot answer. */
  pathPreviewFor(choice: PublicPreviewParams): Promise<PublicPathPreview | typeof REFUSED | null>;
  /** Every live note by name (ADR-0047). */
  notes(): Promise<PublicNotes | null>;
  /** The signed-off updates, newest first. Never older than the site's own hold, so a withdrawn one goes (ADR-0047). */
  updates(): Promise<PublicUpdates | null>;
  update(slug: string): Promise<PublicUpdate | typeof GONE | null>;
}

/** The free daily reading, or null when the API is down or the server gives none: pages then word it without a number. */
export const freeMinutesOf = (plans: PublicPlansResponse | null): number | null =>
  plans && plans.freeMinutesPerDay > 0 ? plans.freeMinutesPerDay : null;
