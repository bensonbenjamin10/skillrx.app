import { NotificationsScreen } from '../src/notifications/NotificationsScreen';
import { SignedInOnly } from '../src/onboarding/SignedInOnly';

/** Me → Notifications: the daily reminder, comeback and wins, and a pause (spine steps 9–10, R1-212). */
export default function NotificationsRoute() {
  return (
    <SignedInOnly>
      <NotificationsScreen />
    </SignedInOnly>
  );
}
