/**
 * The company facts: who runs SkillRx and how a doctor reaches us. Facts, not copy, and this is the one place they
 * live in code: the legal pages (apps/learner/public/legal/*.html) repeat them as text, and
 * apps/learner/src/legalPages.test.ts fails if a page and this file disagree.
 *
 * Taken from Medico (themedico.app, `apps/web/src/lib/company.ts`), the same team's running app, at Benson's ask
 * (13 Dec 2026: "copy from themedico.app"). The support inbox is the one the team reads today. LEDGER R1-58 records
 * what Benson still has to confirm for SkillRx: the entity, the grievance officer, and whether SkillRx gets its own
 * address (support@skillrx.app needs a mailbox first).
 */
export const COMPANY = {
  legalName: 'THRISSUR MEDPG PRIVATE LIMITED',
  address: '69/1584-a1, Srm Road, Near Nirmala Shishu Bhavan Kaloor, Kochi, Kerala 682018, India',
} as const;

export const SUPPORT_EMAIL = 'support@medpgbasics.com';

/** Required in India (Consumer Protection (E-Commerce) Rules 2020; IT Rules 2021): a named officer with a commitment. */
export const GRIEVANCE_OFFICER = {
  name: 'Safiya Salam',
  email: 'safiya@medpg.org',
  hours: 'Monday to Saturday, 10 am to 6 pm IST',
  acknowledgeWithin: '48 hours',
} as const;
