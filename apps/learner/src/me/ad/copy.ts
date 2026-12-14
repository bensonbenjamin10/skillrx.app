/**
 * Ad measurement's words (boards AdOn*, spec design/reviews/ad-measurement-consent/spec.md, D-70). One place, so the
 * terms line, the notice, Me's row and Me's screen never drift apart. The privacy page says the same (privacy v4).
 */

export const AD_TITLE = 'Ad measurement';
export const AD_SWITCH = 'Allow ad measurement';

const WHO = 'SkillRx tells Meta (Facebook, Instagram) and Google (Analytics, Ads)';
const WHY = 'This shows us which of our ads work.';

/** The notice's lede at sign-in. */
export const NOTICE_LEDE = `${WHO} when you sign up, finish your first note, pay or get a refund. ${WHY}`;

/** Me's lede: only what can still happen. The server says whether her first note is done; the app never works it out. */
export const meLede = (firstNoteDone: boolean): string =>
  `While this is on, ${WHO} when you ${firstNoteDone ? 'pay or get a refund' : 'finish your first note, pay or get a refund'}. ${WHY}`;

export const SHARED_TITLE = 'What is shared';
export const sharedItems = (where: 'notice' | 'me'): string[] => [
  'Your mobile number, scrambled. It still identifies you to them.',
  where === 'notice' ? 'A code for your account, and the ad’s own code if an ad brought you here.' : 'A code for your account.',
  'The date and time, and the amount of a payment or refund.',
];
export const NEVER_TITLE = 'Never shared for ads';
export const NEVER_TEXT = 'Your name, which notes you read, your answers or what you ask Rx.';

const ALSO = 'Meta and Google also use what they get to show our ads to people like you, and for their own purposes. What they already have stays with them.';
const RIGHTS = 'For your data rights, write to support@medpgbasics.com. Complaints go to our Grievance Officer: see the';
/** The foot, up to its last link ("Privacy policy."), which the view draws; `footText` is the whole foot as read. */
export const footFor = (where: 'notice' | 'me'): string =>
  where === 'notice'
    ? `You can change this at any time in the Me tab, under Ad measurement. ${ALSO} ${RIGHTS}`
    : `Turning it off stops it from then on. ${ALSO} The website asks on its own, under Cookie choices. ${RIGHTS}`;

/** The one Off line, everywhere: the app speaks only for itself (the website has its own choice). */
export const OFF_LINE = 'Off. The app sends nothing for ads.';

/** The switch row's line, as she reads it and as a screen reader hears it (the switch says On or Off itself). */
export type SwitchLine = 'rest' | 'saving' | 'saved' | 'failed' | 'offline';
export function switchLine(where: 'notice' | 'me', allowed: boolean, line: SwitchLine): { shown: string; spoken: string } {
  const shown =
    line === 'saving'
      ? 'Saving…'
      : line === 'saved'
        ? `Saved. It is ${allowed ? 'on' : 'off'} from now.`
        : line === 'failed'
          ? 'Could not save. Try again.'
          : line === 'offline'
            ? 'No connection. Try again.'
            : !allowed
              ? OFF_LINE
              : where === 'notice'
                ? 'On. Tap to turn it off.'
                : 'On. See below for what is sent.';
  return { shown, spoken: shown.replace(/^(On|Off)\. /, '') };
}

/** Me's row, second line. */
export const meRowLine = (allowed: boolean): string => (allowed ? 'On. Meta and Google are told when you pay.' : OFF_LINE);

/** Toasts after sign-in. */
export const TOAST_SIGNED_UP_OFF = 'Ad measurement is off. Change it in Me.';
export const TOAST_STAYS_OFF = 'Ad measurement stays off for your account.';

/**
 * The terms line under both sign-in steps, in the pieces the view draws between its links ("Terms", "Privacy policy" and
 * the notice's link). Its plain text is the server's notice line word for word (copy.test.ts).
 */
/** The words around the terms line's two links and the foot's link, as drawn (the link keeps "Privacy policy" whole). */
export const TERMS_LEAD = 'By continuing you agree to the ';
export const TERMS_LINK = 'Terms';
export const TERMS_AND = ' and ';
export const PRIVACY_LINK = 'Privacy\u00a0policy';
/** The text a doctor reads, as the server hashes it: a no-break space reads as a space. */
export const asRead = (s: string): string => s.replace(/\u00a0/g, ' ');

export function termsPieces(allowed: boolean): { after: string; notice: string; end: string } {
  return allowed
    ? { after: ', and to ad measurement: SkillRx tells Meta and Google when you sign up, finish your first note, pay or get a refund. ', notice: 'See what is shared, or turn it off', end: '. Your number is used for sign-in, the reminders you choose and ad measurement.' }
    : { after: '. Ad measurement is off: the app sends Meta and Google nothing for ads. ', notice: 'See what is shared, or turn it on', end: '. Your number is used for sign-in and the reminders you choose.' };
}
export const termsText = (allowed: boolean): string => {
  const t = termsPieces(allowed);
  return asRead(`${TERMS_LEAD}${TERMS_LINK}${TERMS_AND}${PRIVACY_LINK}${t.after}${t.notice}${t.end}`);
};
export const footText = (where: 'notice' | 'me'): string => asRead(`${footFor(where)} ${PRIVACY_LINK}.`);
