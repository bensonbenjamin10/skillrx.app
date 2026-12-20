import type { PublicFinish } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { Emphasised } from './Emphasised';

/**
 * The finish line under her time (board OP2): Rx's one sentence, the server's. When it falls after her exam it turns
 * amber with the time that fits as a tap (OP3); never an error.
 */
export function FinishStrip({ finish, stale, onUseMinutes }: { finish: PublicFinish; stale?: boolean; onUseMinutes: (m: number) => void }) {
  return (
    <View style={[styles.box, finish.after ? styles.late : styles.fine, stale && styles.stale]} accessibilityLiveRegion="polite">
      <View style={styles.line}>
        <RxMark size={24} />
        <Emphasised line={finish.line} style={[styles.text, finish.after && styles.lateText]} />
      </View>
      {finish.after && finish.fits ? (
        <View style={styles.fits}>
          <Button size="md" variant="secondary" compact colors={ON_AMBER} label={`Use ${finish.fits.minutes} min`} onPress={() => onUseMinutes(finish.fits!.minutes)} />
          <Text style={[styles.small, styles.lateText]}>{finish.fits.line}</Text>
        </View>
      ) : null}
    </View>
  );
}

const ON_AMBER = { accent: color.amberText, surface: color.surface, text: color.amberText } as const;

const styles = StyleSheet.create({
  box: { borderRadius: radius.md, padding: space.md, gap: space.sm, borderWidth: 1 },
  fine: { backgroundColor: color.tealTint, borderColor: color.tealTint },
  late: { backgroundColor: color.amberTint, borderColor: color.amber },
  stale: { opacity: 0.6 },
  line: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.tealText },
  lateText: { color: color.amberText },
  fits: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.xxxl },
  small: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
