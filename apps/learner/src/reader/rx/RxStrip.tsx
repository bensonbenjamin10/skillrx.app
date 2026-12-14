import { font, radius, type } from '@skillrx/tokens';
import { Button, ButtonRow, Switch } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import { KeepRow } from './KeepRow';
import { RxStripWords } from './RxStripWords';
import type { StripView } from './showMe';
import type { KeepRow as Keep } from './useKeep';

export interface StripActions {
  /** Back: to the answer (a phone, a tablet held upright) or a step (beside the answer). */
  onBack: () => void;
  onNext: () => void;
  /** The last step's Done, and Stop: Rx stops showing and its marks go. */
  onStop: () => void;
  onPause: () => void;
  onResume: () => void;
  onMoving: (on: boolean) => void;
  /** "Keep them", and what became of the marks: the strip's last row, when the show lit something that goes at the end. */
  keep: Keep;
}

interface Props extends StripActions {
  view: StripView;
  /** "Let Rx move the screen" is on. */
  moving: boolean;
  /** Docked full-bleed at the foot of a phone; otherwise a card in the column (a tablet held upright). */
  docked: boolean;
}

/**
 * Rx's strip while it walks the doctor through its marks (boards Rx2ShowPhone, Rx2ShowPortrait, Rx2States2): who is
 * acting and what it shows, Stop, the pair (Back to answer | Next step; Pause or Resume while Rx moves the screen;
 * Done on the last step), the switch that lets Rx move the screen, and that the marks go when it finishes, with "Keep
 * them" (`KeepRow`). Rx never moves the screen unless that switch is on.
 */
export function RxStrip({ view, moving, docked, onBack, onNext, onStop, onPause, onResume, onMoving, keep }: Props) {
  const t = useReaderTheme();
  const left = view.left === 'pause' ? { label: 'Pause', go: onPause } : view.left === 'resume' ? { label: 'Resume', go: onResume } : { label: 'Back to answer', go: onBack };
  return (
    <View style={[docked ? styles.docked : styles.card, { backgroundColor: t.sheet, borderColor: t.sheetBorder }]}>
      <View style={styles.head}>
        <RxStripWords line={view.line} text={view.text} />
        <Button variant="secondary" size="md" label="Stop" accessibilityLabel="Stop: Rx stops showing" onPress={onStop} colors={readerQuietButtons(t)} style={styles.stop} />
      </View>
      <ButtonRow>
        <Button variant="secondary" size="md" label={left.label} onPress={left.go} colors={readerQuietButtons(t)} />
        <Button size="md" label={view.right === 'done' ? 'Done' : 'Next step'} onPress={view.right === 'done' ? onStop : onNext} colors={readerButtons(t)} />
      </ButtonRow>
      {view.canMove ? (
        <View style={styles.move}>
          <Text style={[styles.moveText, { color: t.ink }]}>Let Rx move the screen</Text>
          <Switch value={moving} onValueChange={onMoving} accessibilityLabel="Let Rx move the screen" colors={{ on: t.teal, off: t.muted, thumb: t.surface }} />
        </View>
      ) : null}
      {view.marks ? <KeepRow row={keep} shape="stacked" /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  docked: {
    gap: 8,
    paddingTop: 14,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    shadowColor: '#0F1B2D',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -8 },
    elevation: 12,
  },
  card: {
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: radius.xl,
    shadowColor: '#0F1B2D',
    shadowOpacity: 0.16,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stop: { flexGrow: 0, alignSelf: 'center' },
  move: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  moveText: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
