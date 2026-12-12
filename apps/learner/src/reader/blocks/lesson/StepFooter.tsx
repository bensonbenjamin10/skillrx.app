import { Button, ButtonRow } from '@skillrx/ui';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../../theme';
import { useStepResult } from './stepResult';

/** Where a step is: being answered, answered wrong (try again), or done (move on). */
export type StepPhase = 'answering' | 'wrong' | 'right';

export interface StepFooterProps {
  phase: StepPhase;
  /** The step has a hint the doctor has not opened yet. */
  hintLeft: boolean;
  onHint: () => void;
  /** Answering: the main action ("Check"), or none where a tap answers (pick). */
  check?: { label: string; disabled: boolean; onPress: () => void };
  onRetry: () => void;
  /** After two wrong tries, the answer can be shown. */
  onShow?: () => void;
  onNext: () => void;
  last: boolean;
}

/**
 * The running card's footer: two equal buttons at most, on one row (the button family's ButtonRow). Answering: Hint ·
 * Check. Wrong: Hint or Show answer · Try again. Right: Next step (or Finish), the full width.
 */
export function StepFooter({ phase, hintLeft, onHint, check, onRetry, onShow, onNext, last }: StepFooterProps) {
  const t = useReaderTheme();
  const c = readerButtons(t);
  const onResult = useStepResult();
  useEffect(() => {
    if (phase !== 'answering') onResult?.();
  }, [phase, onResult]);
  // Once the answer can be shown, that comes first: a doctor stuck after two tries should not have to open a hint to find it.
  const second = onShow ? (
    <Button key="show" label="Show answer" variant="secondary" colors={c} onPress={onShow} />
  ) : hintLeft ? (
    <Button key="hint" label="Hint" variant="secondary" colors={c} onPress={onHint} />
  ) : null;
  const main =
    phase === 'right' ? (
      <Button key="next" label={last ? 'Finish' : 'Next step'} colors={c} onPress={onNext} />
    ) : phase === 'wrong' ? (
      <Button key="retry" label="Try again" colors={c} onPress={onRetry} />
    ) : check ? (
      <Button key="check" label={check.label} colors={c} disabled={check.disabled} onPress={check.onPress} />
    ) : null;
  const buttons = (phase === 'right' ? [main] : [second, main]).filter(Boolean);
  if (!buttons.length) return null;
  // A step a tap answers (pick) has no main action: its hint is a quiet link, never a lone full-width button that
  // reads as the step's action (device test 12 Dec).
  if (!main && hintLeft && !onShow)
    return (
      <View style={styles.alone}>
        <Button label="Hint" variant="link" colors={c} onPress={onHint} />
      </View>
    );
  return (
    <View style={[styles.footer, { borderTopColor: t.border }]}>
      <ButtonRow>{buttons}</ButtonRow>
    </View>
  );
}

const styles = StyleSheet.create({ footer: { borderTopWidth: 1, paddingTop: 14 }, alone: { alignItems: 'flex-start' } });
