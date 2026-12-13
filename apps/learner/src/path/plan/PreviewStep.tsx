import type { WeekMinutes, WeeksPreview, WeeksSettings } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { Button, ButtonRow, StatusStrip } from '@skillrx/ui';
import { type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { minuteChoice } from './flow';
import { PlanFrame } from './PlanFrame';
import type { Applying } from './PlanWithRxScreen';
import { PreviewBody } from './PreviewBody';
import { RxBox } from './RxBox';
import type { PreviewLoad } from './usePreview';

interface Props {
  preview: WeeksPreview | null;
  /** The answer is to the change on screen now: only then can it be applied (review H1). */
  fresh: boolean;
  failed: Extract<PreviewLoad, { state: 'failed' }> | null;
  applying: Applying;
  minutes: WeekMinutes | null;
  onClose: () => void;
  onApply: () => void;
  onRetry: () => void;
  onStartOver: () => void;
  onPickAgain: () => void;
  onPlans: () => void;
  onTakeAlternative: (s: WeeksSettings) => void;
  onChangeWhatISaid: () => void;
  sheet: ReactNode;
}

/**
 * "Here’s what would change" (boards PlanPreviewPhone, PlanStates): the preview with Keep my plan and Apply; Done
 * alone when nothing would change; the choice of 15 min a day when days off would end the path after the first mock
 * ("Can't fit before your first mock"); See plans when a day needs a subscription; and each way Apply can fail, with
 * the one step that answers it.
 */
export function PreviewStep(props: Props) {
  const { preview: p, fresh, failed, applying, minutes, onClose } = props;
  const [mine, setMine] = useState(false);
  const busy = applying.state === 'busy';
  const cause = applying.state === 'failed' ? applying.cause : (failed?.cause ?? null);
  const alternative = fresh && p?.alternative && !mine ? p.alternative : null;
  const needsPlans = cause === 'plans' || (fresh && p?.reason === 'needsSubscription');
  const strip = applying.state === 'failed' ? applying.text : failed ? failed.text : null;

  const footer =
    cause === 'moved' ? (
      <Button label="See the new preview" onPress={props.onStartOver} />
    ) : cause === 'stale' ? (
      <Button label="Pick again" onPress={props.onPickAgain} />
    ) : needsPlans ? (
      <ButtonRow>
        <Button variant="secondary" label="Keep my plan" onPress={onClose} />
        <Button label="See plans" onPress={props.onPlans} />
      </ButtonRow>
    ) : alternative ? (
      <ButtonRow>
        <Button variant="secondary" label={minutes === 0 || minutes === null ? 'All days off' : `${minuteChoice(minutes)} a day`} onPress={() => setMine(true)} />
        <Button label="15 min a day" onPress={() => props.onTakeAlternative(alternative.settings)} />
      </ButtonRow>
    ) : fresh && p && !p.changed ? (
      <Button variant="secondary" label="Done" onPress={onClose} />
    ) : (
      <View style={styles.foot}>
        <Button variant="link" label="Change what I said" onPress={props.onChangeWhatISaid} disabled={busy} />
        <ButtonRow>
          <Button variant="secondary" label="Keep my plan" onPress={onClose} disabled={busy} />
          <Button label={cause === 'offline' || cause === 'other' ? 'Try again' : busy ? 'Applying…' : 'Apply'} busy={busy} disabled={!p || !fresh} onPress={failed ? props.onRetry : props.onApply} />
        </ButtonRow>
      </View>
    );
  return (
    <PlanFrame title="Here’s what would change" mark={false} step={null} onClose={onClose} footer={footer}>
      <View style={styles.root}>
        {strip ? <StatusStrip text={strip} /> : null}
        {alternative ? <RxBox text={`${alternative.lead} ${alternative.line}`} working={false} /> : p && fresh ? <PreviewBody preview={p} /> : failed ? null : <RxBox text={null} working />}
      </View>
      {props.sheet}
    </PlanFrame>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.lg },
  foot: { gap: space.xs },
});
