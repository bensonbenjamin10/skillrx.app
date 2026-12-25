import { useLocalSearchParams } from 'expo-router';
import { SignedInOnly } from '../../src/onboarding/SignedInOnly';
import { UpdatesScreen } from '../../src/updates/UpdatesScreen';

/** See all: what is new in the doctor's subject (ADR-0038). `u` names the one open beside the list. */
export default function UpdatesRoute() {
  const { u } = useLocalSearchParams<{ u?: string }>();
  return (
    <SignedInOnly>
      <UpdatesScreen slug={null} picked={u ?? null} />
    </SignedInOnly>
  );
}
