import { BONES, Skeleton } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * The note while it is put at its opening place (re-walk N3; design gate item 7): the reader's loading shapes stay over
 * it, and the note itself is laid out but not drawn, until the first scroll to the place (`usePosition`'s `placed`). So
 * the first frame of the note is its place (the saved one, `?at=`, or Today's listen place), never its top.
 */
export function OpeningCover({ placed, tint, children }: { placed: boolean; tint: string; children: ReactNode }) {
  return (
    <View>
      <View style={placed ? null : styles.hidden} accessibilityElementsHidden={!placed} importantForAccessibility={placed ? 'auto' : 'no-hide-descendants'}>
        {children}
      </View>
      {placed ? null : (
        <View style={styles.bones} pointerEvents="none">
          <Skeleton bones={BONES.note} label="Loading the note" tint={tint} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { opacity: 0 },
  // Where the loading shapes stood before the note came in (`ReaderStates`), so nothing moves between the two.
  bones: { position: 'absolute', top: 0, left: 0, right: 0, paddingTop: 24 },
});
