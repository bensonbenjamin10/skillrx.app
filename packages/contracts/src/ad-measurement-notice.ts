/**
 * The words a doctor is shown about ad measurement, by notice version (spec design/reviews/ad-measurement-consent,
 * approved D-70). The server keeps, with every change of her choice, the version she was shown and a hash of these
 * words, so what she said yes to can be shown later. **Words under a version never change**: a change in substance is
 * a new version with its own entry, and the server refuses a yes under a version it does not hold. The app draws its
 * own screens; a test there pins its words to these.
 */

/** What SkillRx may tell Meta and Google about a doctor. A notice lists the ones its words name. */
export const AD_EVENTS = ['sign_up', 'first_note', 'payment', 'refund'] as const;
export type AdEvent = (typeof AD_EVENTS)[number];

/** Where she read the words: the sign-in screens (the terms line and the notice behind it), or the Me screen. */
export type AdSurface = 'signIn' | 'me';

export interface AdNotice {
  /** The events these words name. Nothing else is sent for a doctor whose yes was under this notice. */
  events: readonly AdEvent[];
  /** The words by surface, one entry per piece of text as drawn (a title, a paragraph, a list item), in reading order. */
  text: Record<AdSurface, readonly string[]>;
}

const WHO = 'SkillRx tells Meta (Facebook, Instagram) and Google (Analytics, Ads)';
const WHY = 'This shows us which of our ads work.';
const NUMBER = 'Your mobile number, scrambled. It still identifies you to them.';
const WHEN = 'The date and time, and the amount of a payment or refund.';
const NEVER = 'Your name, which notes you read, your answers or what you ask Rx.';
const ALSO = 'Meta and Google also use what they get to show our ads to people like you, and for their own purposes. What they already have stays with them.';
const RIGHTS = 'For your data rights, write to support@medpgbasics.com. Complaints go to our Grievance Officer: see the Privacy policy.';

export const AD_NOTICES: Readonly<Record<string, AdNotice>> = {
  '2026-12-14': {
    events: AD_EVENTS,
    text: {
      signIn: [
        'By continuing you agree to the Terms and Privacy policy, and to ad measurement: SkillRx tells Meta and Google when you sign up, finish your first note, pay or get a refund. See what is shared, or turn it off. Your number is used for sign-in, the reminders you choose and ad measurement.',
        'By continuing you agree to the Terms and Privacy policy. Ad measurement is off: the app sends Meta and Google nothing for ads. See what is shared, or turn it on. Your number is used for sign-in and the reminders you choose.',
        'Ad measurement',
        `${WHO} when you sign up, finish your first note, pay or get a refund. ${WHY}`,
        'Allow ad measurement',
        'What is shared',
        NUMBER,
        'A code for your account, and the ad’s own code if an ad brought you here.',
        WHEN,
        'Never shared for ads',
        NEVER,
        `You can change this at any time in the Me tab, under Ad measurement. ${ALSO} ${RIGHTS}`,
      ],
      me: [
        'Ad measurement',
        `While this is on, ${WHO} when you finish your first note, pay or get a refund. ${WHY}`,
        `While this is on, ${WHO} when you pay or get a refund. ${WHY}`,
        'Allow ad measurement',
        'What is shared',
        NUMBER,
        'A code for your account.',
        WHEN,
        'Never shared for ads',
        NEVER,
        `Turning it off stops it from then on. ${ALSO} The website asks on its own, under Cookie choices. ${RIGHTS}`,
      ],
    },
  },
};

/** A notice's words on one surface as they are hashed: the lines joined by a line break, in Unicode's NFC form. */
export const adNoticeText = (notice: AdNotice, surface: AdSurface): string => notice.text[surface].join('\n').normalize('NFC');
