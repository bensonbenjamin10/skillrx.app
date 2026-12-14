import { font, radius, space, type } from '@skillrx/tokens';
import { Button, ButtonRow, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../theme';
import { RxSays } from './RxSays';

export type ListenEnding = { kind: 'end'; minutes: number; right: number; checks: number } | { kind: 'limit'; section: boolean };

interface Props {
  ending: ListenEnding;
  onToday: () => void;
  /** The end: Finish topic (listening to the end proves reading, R1-25 P5). The limit: See plans. */
  onPrimary: () => void;
  busy?: boolean;
}

/** "11 minutes listened · 3 of 4 checks right" (the minutes are the device's own count, server plan v2 L8). */
export const endLine = (e: Extract<ListenEnding, { kind: 'end' }>): string =>
  [`${Math.max(1, e.minutes)} minute${e.minutes === 1 ? '' : 's'} listened`, e.checks > 0 ? `${e.right} of ${e.checks} checks right` : null].filter(Boolean).join(' · ');

/**
 * Where Listen ends (board ListenStates2 "End of the note", ListenCheckStates "Free reading used"): at the note's end,
 * "That's the note" with the minutes listened and the checks right, Back to Today | Finish topic; at today's limit,
 * Rx's line that the voice stopped at the end of this part, Back to Today | See plans. It stands where the player was.
 */
export function ListenEnd({ ending, onToday, onPrimary, busy }: Props) {
  const t = useReaderTheme();
  const { layoutClass, contentWidth } = useReaderLayout();
  const wide = layoutClass !== 'phone';
  const colors = readerButtons(t);
  return (
    <View style={[styles.slot, wide ? { alignItems: 'center' } : null]}>
      <View accessibilityRole="summary" style={[styles.card, { backgroundColor: t.surface, borderColor: t.border }, wide ? { width: contentWidth } : null]}>
        {ending.kind === 'end' ? (
          <>
            <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>That’s the note</Text>
            <Text style={[styles.line, { color: t.muted }]}>{endLine(ending)}</Text>
          </>
        ) : (
          <View style={[styles.rx, { backgroundColor: t.float }]}>
            <RxSays line={`That’s today’s free reading. The voice stopped at the end of this ${ending.section ? 'section' : 'part'}.`} />
          </View>
        )}
        <ButtonRow>
          <Button label="Back to Today" variant="secondary" colors={colors} onPress={onToday} />
          <Button label={ending.kind === 'end' ? 'Finish topic' : 'See plans'} busy={busy} colors={colors} onPress={onPrimary} />
        </ButtonRow>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: { padding: space.md },
  card: { padding: space.lg, gap: space.md, borderWidth: 1, borderRadius: radius.xl },
  rx: { padding: space.md, borderRadius: radius.md },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
