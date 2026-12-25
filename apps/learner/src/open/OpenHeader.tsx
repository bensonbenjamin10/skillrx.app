import { color, font, openNotes, space, type } from '@skillrx/tokens';
import { Button, useOpenLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OPEN_MARK, OpenMark } from './OpenMark';
import { OpenSay, type Say } from './OpenSay';
import { useMood } from './scene/moods';

const OVER_SKY = { accent: openNotes.outline, surface: openNotes.outlineFill, text: color.onAccent } as const;

export interface OpenAccount {
  label: string;
  onPress: () => void;
}

/** Over the notes: the mark, what Rx says, and the way to an account. On a phone Rx speaks where the name stood. */
export function OpenHeader({ say, account }: { say: Say | null; account?: OpenAccount }) {
  const { mode, headTop, headLeft, width, panel } = useOpenLayout();
  const insets = useSafeAreaInsets();
  const { landed } = useMood();
  const sheet = mode === 'sheet';
  // Beside the panel the header ends where the scene does.
  const right = mode === 'side' ? panel.width + panel.inset * 2 : headLeft;
  // The splash's mark is still on its way here: nothing is written before it lands.
  if (!landed) return null;
  return (
    <View pointerEvents="box-none" style={[styles.box, { top: insets.top + headTop, left: headLeft + insets.left, width: width - headLeft - right - insets.left }]}>
      <View style={styles.row} pointerEvents="box-none">
        <OpenMark />
        {sheet && say ? <View style={styles.beside}><OpenSay {...say} /></View> : <Text style={styles.name}>SkillRx</Text>}
        {account ? <Button size="md" variant="secondary" colors={OVER_SKY} label={account.label} onPress={account.onPress} style={styles.account} /> : null}
      </View>
      {!sheet && say ? <OpenSay {...say} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.sm + 2, minHeight: OPEN_MARK },
  beside: { flex: 1, marginTop: 2 },
  name: { flex: 1, fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: OPEN_MARK, color: color.onAccent },
  account: { borderRadius: 22 },
});
