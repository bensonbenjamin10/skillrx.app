import { DEVICE_REPORTS_NETWORK } from '../network/reported';

/**
 * The words of the shared states (board "States"), in one place so a screen cannot drift from the board. Where the
 * board's words promise more than release 1 does, the promise is narrowed and the change noted in docs/ledger/R1-11.md.
 */
/**
 * SkillRx did not answer while the device has a network (round 2, A53): it names what failed, never "You're offline",
 * and says the one thing the doctor worries about.
 */
export const UNREACHABLE_COPY = {
  title: "Can’t reach SkillRx right now",
  body: "Nothing you’ve done is lost.",
  action: 'Try again',
} as const;

/** The device itself says it has no network (the web's browser): "You're offline" is then a fact. */
const DEVICE_OFFLINE_COPY = {
  title: "You’re offline",
  body: "Check your connection. Nothing you’ve done is lost.",
  action: 'Try again',
} as const;

/**
 * The words for the offline state: "You're offline" only where the device reports it; where offline is inferred from
 * calls that got no answer (phone and tablet in release 1), the unreachable words.
 */
export const offlineCopyFor = (deviceReports: boolean) => (deviceReports ? DEVICE_OFFLINE_COPY : UNREACHABLE_COPY);

/** One offline state on every screen of this platform. */
export const OFFLINE_COPY = offlineCopyFor(DEVICE_REPORTS_NETWORK);
export const OFFLINE_TITLE = OFFLINE_COPY.title;

/**
 * Offline while reading (board: "You're offline. Today's topic and cards are saved on this device."). The open note is
 * held in memory, not yet stored for a cold start (R1-04: reading the last note offline is not built), so it says the
 * note stays open rather than that it is saved.
 */
export const OFFLINE_READING = {
  title: OFFLINE_TITLE,
  body: "This note stays open. Your answers sync when you’re back; explanations need a connection.",
} as const;

/**
 * Offline on Today with a plan already on screen: one status line over it, not a card (round 2, A54). "Offline" only
 * where the device reports it (web); where it is inferred (phone and tablet), it names what failed.
 */
export const offlineTodayFor = (deviceReports: boolean) =>
  ({
    line: deviceReports ? 'Offline. Showing your last plan.' : 'Can’t reach SkillRx. Showing your last plan.',
    action: 'Try again',
  }) as const;
export const OFFLINE_TODAY = offlineTodayFor(DEVICE_REPORTS_NETWORK);

/**
 * Offline on the Library with a list already on screen. The board says "Notes you opened before still read"; release 1
 * does not keep notes on the device yet (R1-04), so the line only says the list is the last one loaded.
 */
export const offlineLibraryFor = (deviceReports: boolean) =>
  ({
    line: deviceReports ? 'Offline. Showing your last list.' : 'Can’t reach SkillRx. Showing your last list.',
    action: 'Try again',
  }) as const;
export const OFFLINE_LIBRARY = offlineLibraryFor(DEVICE_REPORTS_NETWORK);

/** A quiet refresh of the Library failed with a list on screen: the list is the last one loaded, and says so. */
export const STALE_LIBRARY = { line: 'Couldn’t refresh. Showing your last list.', action: 'Try again' } as const;

/** A quiet refresh of the Path failed with a plan on screen: the plan is the last one loaded, and says so. */
export const STALE_PATH = { line: 'Couldn’t refresh. Showing your last plan.', action: 'Try again' } as const;

/** "3 answers waiting to sync" (board "States", Offline · reading). */
export const waitingLabel = (n: number): string => `${n} ${n === 1 ? 'answer' : 'answers'} waiting to sync`;
