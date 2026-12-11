import type { CardReportGroup } from '@skillrx/contracts';
import type { StoredCard } from '../domain/model';

/** A doctor's report of a card, as stored. */
export interface StoredCardReport {
  id: string;
  doctorId: string;
  cardId: string;
  reason: string | null;
  createdAt: Date;
}

/** What the doctor was shown when they reported: the topic's live version, and the live note's faces or the pinned ones. */
export interface ReportedAs {
  topicVersion: number;
  shown: 'live' | 'pinned';
}

/** What became of a report: recorded now, already made against this live version, or over the doctor's daily limit. */
export type ReportOutcome = { kind: 'created'; report: StoredCardReport } | { kind: 'existing'; report: StoredCardReport } | { kind: 'limited' };

/** Port: the doctor's card reports. Implemented by card-reports.repository.ts. */
export interface CardReports {
  /**
   * Records a report of `card` once per doctor, card and live version, pinning what was shown. A card already reported
   * by this doctor against this live version keeps its first report (`existing`, whatever the reason this time). A new
   * report when the doctor made `limit.max` or more since `limit.since` is `limited`. Checked and written under one
   * per-doctor lock, so reports sent at once never pass the limit together.
   */
  report(card: StoredCard, as: ReportedAs, reason: string | null, now: Date, limit: { since: Date; max: number }): Promise<ReportOutcome>;
  /**
   * Reports for reviewers, grouped by topic, live version and source, newest group first, at most `limit` groups, each
   * with its count, distinct doctors, faces shown, distinct reasons (newest first, at most `reasons`) and latest time.
   */
  groups(limit: number, reasons: number): Promise<CardReportGroup[]>;
}
export const CARD_REPORTS = Symbol('CARD_REPORTS');
