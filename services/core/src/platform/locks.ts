/**
 * Every Postgres advisory lock namespace in the API, in one place, so two contexts never pick the same number (server
 * plan v2 M2). A lock is `pg_advisory_xact_lock(<namespace>, <key>)`: the namespace from here, the key a constant or
 * `hashtext(<id>)`. Pick the next free number in the context's block for a new lock, and add it here.
 *
 * identity 1001–1004 and 1401 · billing 1101–1102 · content 1201–1203 · engagement 1301 · learning 2101, 2201, 2301,
 * 2401–2404 · updates 1501.
 */
export const LOCKS = {
  /** identity: code sends by phone and by IP, checks by phone and by IP (a refresh family shares 1003, by its id). */
  identitySendPhone: 1001,
  identitySendIp: 1002,
  identityCheckPhone: 1003,
  identityCheckIp: 1004,
  /** identity: one refresh-token family at a time. */
  identityFamily: 1003,
  /** identity: the account deletion tick. */
  identityErasureTick: 1401,
  /** billing: one doctor's meter (beats, stops, credits). */
  billingMeter: 1101,
  /** billing: one doctor's plans. */
  billingPlan: 1102,
  /** content: the search indexer's tick. */
  contentSearchTick: 1201,
  /** content: the catalogue fill. */
  contentCatalogueFill: 1202,
  /** content: Listen's recorder: key 1 the claim and the budget, key 2 the script write and backfill (R1-25 P2a). */
  contentListen: 1203,
  /** engagement: the reminders tick. */
  engagementRemindersTick: 1301,
  /** learning: one doctor's card reports, Rx asks, saved things, highlights, ink and section notes. */
  learningReports: 2101,
  learningAsks: 2201,
  learningSaved: 2301,
  learningHighlights: 2401,
  learningInk: 2402,
  learningNotes: 2403,
  /** learning: one doctor's Watch later (R1-25 P6). */
  learningWatchLater: 2404,
  /** updates: one doctor's saves, asks and questions (ADR-0038). */
  updatesDoctor: 1501,
} as const;
