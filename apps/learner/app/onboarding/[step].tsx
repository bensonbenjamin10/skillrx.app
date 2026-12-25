import { Redirect } from 'expo-router';

/** The setup pages before the opening asked their questions (ADR-0034, ADR-0042): an old link goes to the front door. */
export default function OldSetup() {
  return <Redirect href="/" />;
}
