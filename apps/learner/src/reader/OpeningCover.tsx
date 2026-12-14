import { BONES, Skeleton } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * The note while it is put at its opening place (re-walk N3; design gate item 7): the reader's loading shapes stand over
 * the note's view (`ReaderScreen`'s `cover`, fixed to the view, never scrolled with the note), and the note itself is
 * laid out but not drawn, until the first scroll to the place (`usePosition`'s `placed`). The cover lifts only after a
 * frame has been painted with the note drawn at its place under it (R2-1): no frame shows an empty column, and the
 * first frame of the note is its place (the saved one, `?at=`, or Today's listen place), never its top.
 */
export function useOpeningCover(placed: boolean, tint: string) {
  const [lifted, setLifted] = useState(placed);
  useEffect(() => {
    if (!placed || lifted) return;
    // The first frame paints the note at its place under the cover; the second lifts the cover.
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setLifted(true));
    });
    return () => cancelAnimationFrame(id);
  }, [placed, lifted]);
  return lifted ? null : <OpeningShapes tint={tint} />;
}

function OpeningShapes({ tint }: { tint: string }) {
  return (
    <View style={styles.bones}>
      <Skeleton bones={BONES.note} label="Loading the note" tint={tint} />
    </View>
  );
}

/** The note's own wrapper while the cover is over it: laid out (so it can be measured and scrolled to) but not drawn or read out. */
export function openingHidden(placed: boolean) {
  return placed ? {} : ({ style: styles.hidden, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const);
}

const styles = StyleSheet.create({
  hidden: { opacity: 0 },
  // Where the loading shapes stood before the note came in (`ReaderStates`), so nothing moves between the two.
  bones: { paddingTop: 24 },
});
