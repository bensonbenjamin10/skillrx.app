import { Screen, StatePanel } from '@skillrx/ui';
import { useSession } from '../session/context';
import { OFFLINE_COPY } from './copy';

/**
 * The app could not learn who is signed in (the web's start is a cookie refresh, and SkillRx did not answer). The
 * doctor stays on the screen they opened and sees the one offline state where its content would be, never Welcome:
 * Try again reads the session again, and the screen opens in place once it answers.
 */
export function Unreachable() {
  const { retry } = useSession();
  return (
    <Screen kind="form">
      <StatePanel announce="status" title={OFFLINE_COPY.title} body={OFFLINE_COPY.body} actions={[{ label: OFFLINE_COPY.action, onPress: retry }]} />
    </Screen>
  );
}
