import { Redirect } from 'expo-router';

/** The old Me → Reminder address (links, history): Me → Notifications replaced it (R1-212). */
export default function ReminderRoute() {
  return <Redirect href="/notifications" />;
}
