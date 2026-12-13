import { space } from '@skillrx/tokens';
import { Button, StatusStrip } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { Group } from './Group';
import { canManageSubscription, openManageSubscription, type Store } from './manageSubscription';
import type { PlanNote } from './words';

/**
 * The doctor's plan on the deletion screens (rule 5): a store that keeps billing is the amber strip with "Manage
 * subscription ›" under it (on a phone or tablet only), opening the page of the store that bills it; any other plan is a quiet group.
 */
export function PlanNotice({ note, store }: { note: PlanNote; store: Store | null }) {
  if (!note) return null;
  if (note.kind === 'group') return <Group title="Your plan" text={note.text} />;
  return (
    <View style={styles.box}>
      <StatusStrip text={note.text} />
      {canManageSubscription() ? (
        <Button variant="link" label="Manage subscription ›" accessibilityLabel="Manage subscription" onPress={() => openManageSubscription(store)} style={styles.link} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: space.xl, gap: space.xs },
  link: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});
