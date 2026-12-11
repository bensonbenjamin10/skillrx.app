import { Screen, StatePanel } from '@skillrx/ui';
import { useOnline } from '../network/useOnline';
import { useSession } from '../session/context';
import { OFFLINE_COPY, UNREACHABLE_COPY } from './copy';

/**
 * The app could not learn who is signed in (the web's start is a cookie refresh, and SkillRx did not answer). The
 * doctor stays on the screen they opened, never Welcome: "Can't reach SkillRx" where its content would be, or the
 * offline state when the device itself reports no network. Try again reads the session again, and the screen opens in
 * place once it answers.
 */
export function Unreachable() {
  const { retry } = useSession();
  const c = useOnline() ? UNREACHABLE_COPY : OFFLINE_COPY;
  return (
    <Screen kind="form">
      <StatePanel announce="status" title={c.title} body={c.body} actions={[{ label: c.action, onPress: retry }]} />
    </Screen>
  );
}
