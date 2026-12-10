import { SignedInOnly } from '../src/onboarding/SignedInOnly';
import { ReminderScreen } from '../src/reminder/ReminderScreen';

/** Me → Reminder: change the daily reminder or turn it off (spine step 9, after the first win). */
export default function ReminderRoute() {
  return (
    <SignedInOnly>
      <ReminderScreen />
    </SignedInOnly>
  );
}
