import type { StoredCard } from '../domain/model';

/** A doctor's report of a card, as stored. */
export interface StoredCardReport {
  id: string;
  doctorId: string;
  cardId: string;
  reason: string | null;
  createdAt: Date;
}

/** Port: the doctor's card reports. Implemented by card-reports.repository.ts. */
export interface CardReports {
  /**
   * Records a report of `card` once per doctor and card, pinning what the card was made from. A card already reported
   * by this doctor keeps its first report (`created` false), whatever the reason this time.
   */
  report(card: StoredCard, reason: string | null, now: Date): Promise<{ report: StoredCardReport; created: boolean }>;
  /** The doctor's report of this card, if they made one. */
  find(doctorId: string, cardId: string): Promise<StoredCardReport | null>;
  /** How many reports the doctor made since `since` (the rate limit's window). */
  countSince(doctorId: string, since: Date): Promise<number>;
}
export const CARD_REPORTS = Symbol('CARD_REPORTS');
