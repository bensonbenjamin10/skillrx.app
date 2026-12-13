import { color, font, space, type } from '@skillrx/tokens';
import { BACK_SLOT, BackButton, RxMark, useLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface Props {
  /** Where ← goes. None: its 44-pt place is kept empty, so nothing beside or under it moves between steps (A09). */
  onBack?: () => void;
  backDisabled?: boolean;
  backLabel?: string;
  /** Drawn beside ← on phones and under the brand row elsewhere: the step bar. */
  children?: ReactNode;
  /**
   * Show the SkillRx mark and name beside ← on the web too, for a card with no side panel to carry the brand (Delete
   * my account: Google Play asks that the page names the app). Tablets always show it.
   */
  brand?: boolean;
}

/**
 * The top of every sign-in and setup step (round 2, A01, A09): the one ← at the top left, in the same place at every
 * size. Phones: ← then the step bar in one row. Tablet: the card's brand row, ← first, the step bar under it. Web: ←
 * at the column's top left (the brand is in the side panel), the step bar under it.
 */
export function FrameTop({ onBack, backDisabled, backLabel, children, brand }: Props) {
  const { layoutClass } = useLayout('form', true);
  const back = onBack ? <BackButton onPress={onBack} disabled={backDisabled} accessibilityLabel={backLabel} /> : <View style={styles.slot} />;
  if (layoutClass === 'phone')
    return (
      <View style={styles.row}>
        {back}
        {children ? <View style={styles.fill}>{children}</View> : null}
      </View>
    );
  return (
    <View style={styles.wide}>
      <View style={styles.row}>
        {/* No ← (the first win): the brand starts at the card's edge, not after an empty slot (A3-17). */}
        {onBack ? back : null}
        {layoutClass === 'tablet' || brand ? (
          <View style={styles.brand}>
            <RxMark size={32} />
            <Text style={styles.name}>SkillRx</Text>
          </View>
        ) : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: BACK_SLOT },
  slot: { width: BACK_SLOT - 10, height: BACK_SLOT },
  fill: { flex: 1 },
  wide: { gap: space.lg },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  name: { color: color.ink, fontFamily: font.headingBold, fontSize: type.lead.size },
});
