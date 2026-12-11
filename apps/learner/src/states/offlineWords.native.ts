/**
 * How the offline state is worded on phone and tablet. Release 1 has no network library there (netinfo needs a dev
 * build): offline is inferred from calls that got no answer, which a SkillRx outage looks exactly like. So the words
 * name what is known, that SkillRx can't be reached, and that the connection is the likely cause. Until netinfo lands
 * (docs/ledger/R1-11.md).
 */
export const OFFLINE_TITLE = "Can't reach SkillRx. Check your connection.";
