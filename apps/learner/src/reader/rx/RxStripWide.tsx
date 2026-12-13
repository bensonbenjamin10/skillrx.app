import { font, radius, type } from '@skillrx/tokens';
import { BUTTON_ROW, Button, ButtonRow, Switch } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../theme';
import { KeepRow } from './KeepRow';
import type { StripActions } from './RxStrip';
import { RxStripWords } from './RxStripWords';
import type { StripView } from './showMe';

/** Each button of the pair beside the words (board Rx2ShowTablet). */
const PAIR_BUTTON = 132;

interface Props extends StripActions {
  view: StripView;
  moving: boolean;
}

/**
 * Rx's strip where the answer is beside or under the note (boards Rx2AnswerTablet, Rx2ShowTablet, Rx2AnswerPortrait).
 * Before the walk it is one row: that Rx is showing its marks, how many, "Keep them" and Stop. Walking, two rows: the
 * step with Back | Next step (Pause or Resume while Rx moves the screen; Done on the last) and Stop, then the switch
 * that lets Rx move the screen and that the marks go when it finishes, with "Keep them" (`KeepRow`). Back steps back
 * here: the answer never left the screen.
 */
export function RxStripWide({ view, moving, onBack, onNext, onStop, onPause, onResume, onMoving, keep }: Props) {
  const t = useReaderTheme();
  const box = [styles.box, { backgroundColor: t.sheet, borderColor: t.sheetBorder }];
  const stop = <Button variant="secondary" size="md" label="Stop" accessibilityLabel="Stop: Rx stops showing" onPress={onStop} colors={readerQuietButtons(t)} style={styles.stop} />;
  if (!view.walking)
    return (
      <View style={[box, styles.places]}>
        <RxStripWords line={view.line} text={view.text} oneLine whole={!!view.marks && keep.line.amber} />
        {view.marks ? <KeepRow row={keep} shape="one" /> : null}
        {stop}
      </View>
    );
  const left = view.left === 'pause' ? { label: 'Pause', go: onPause } : view.left === 'resume' ? { label: 'Resume', go: onResume } : { label: 'Back', go: onBack };
  return (
    <View style={[box, styles.walk]}>
      <View style={[styles.row, styles.step]}>
        <RxStripWords line={view.line} text={view.text} />
        <View style={styles.pair}>
          <ButtonRow>
            <Button variant="secondary" size="md" label={left.label} onPress={left.go} colors={readerQuietButtons(t)} />
            <Button size="md" label={view.right === 'done' ? 'Done' : 'Next step'} onPress={view.right === 'done' ? onStop : onNext} colors={readerButtons(t)} />
          </ButtonRow>
        </View>
        {stop}
      </View>
      {view.canMove || view.marks ? (
        <View style={[styles.row, styles.second, { borderColor: t.sheetBorder }]}>
          {view.canMove ? (
            <>
              <Text style={[styles.moveText, { color: t.ink }]}>Let Rx move the screen</Text>
              <Switch value={moving} onValueChange={onMoving} accessibilityLabel="Let Rx move the screen" colors={{ on: t.teal, off: t.muted, thumb: t.surface }} />
            </>
          ) : null}
          {view.marks ? <KeepRow row={keep} shape="wide" /> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: radius.card,
    shadowColor: '#0F1B2D',
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  places: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingLeft: 14, paddingRight: 8 },
  walk: { gap: 6, paddingTop: 10, paddingRight: 10, paddingBottom: 6, paddingLeft: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  // Room for a two-line title always, so the strip keeps its height from step to step (PR 81 design pass, L4).
  step: { minHeight: 56 },
  pair: { width: PAIR_BUTTON * 2 + BUTTON_ROW.gap },
  stop: { flexGrow: 0, alignSelf: 'center' },
  second: { minHeight: 44, borderTopWidth: 1, paddingTop: 4 },
  moveText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
