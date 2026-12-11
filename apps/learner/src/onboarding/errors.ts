import { ApiCallError } from '@skillrx/api-client';
import { network } from '../network/status';
import { OFFLINE_COPY, UNREACHABLE_COPY } from '../states/copy';

/** The offline line, said only where the device reports no network; StateView shows it as the shared offline state. */
export const OFFLINE = `${OFFLINE_COPY.title}. ${OFFLINE_COPY.body}`;
/** SkillRx did not answer while the device has a network: StateView shows it as "Can't reach SkillRx". */
export const UNREACHABLE = `${UNREACHABLE_COPY.title}. ${UNREACHABLE_COPY.body}`;

/** A call that got no answer: offline when the device says it has no network, otherwise SkillRx could not be reached. */
export const noAnswerLine = (online: boolean = network.online()): string => (online ? UNREACHABLE : OFFLINE);

/** What a doctor sees when loading or saving an answer fails (board "States"). Branches on the typed code. */
export function onboardingError(e: unknown, online: boolean = network.online()): string {
  if (!(e instanceof ApiCallError)) return "Couldn't save that. Try again.";
  switch (e.code) {
    case 'NETWORK':
    case 'TIMEOUT':
      return noAnswerLine(online);
    case 'VALIDATION_FAILED':
      // The server's refusal is written for doctors ("NEET PG is not an exam for Resident.").
      return e.message;
    default:
      return e.traceId ? `Something went wrong. Try again. (Ref ${e.traceId.slice(0, 8)})` : 'Something went wrong. Try again.';
  }
}
