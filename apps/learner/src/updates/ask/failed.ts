import { ApiCallError } from '@skillrx/api-client';
import { UPDATE_QUESTIONS_OPEN_MAX } from '@skillrx/contracts';
import { isNetworkError } from '../../states/failure';

/** Why a question got no answer, in words that say what to do. Branches on the typed code. */
export function askFailed(e: unknown, to: 'rx' | 'doctor'): string {
  if (isNetworkError(e)) return 'Can’t reach SkillRx right now. Your question is still here.';
  const code = e instanceof ApiCallError ? e.code : null;
  if (code === 'RX_DAILY_LIMIT') return 'Rx has answered all it can about updates today. It is back tomorrow. You can still send this to a reviewing doctor.';
  if (code === 'RATE_LIMITED') return to === 'rx' ? 'That is a lot of questions in a minute. Wait a moment, then ask again.' : `You have ${UPDATE_QUESTIONS_OPEN_MAX} questions waiting. Once one is answered, you can send another.`;
  if (code === 'NOT_FOUND') return 'This update is no longer here.';
  return to === 'rx' ? 'Rx could not answer just now. Try again, or send this to a reviewing doctor.' : 'Your question was not sent. Try again.';
}
