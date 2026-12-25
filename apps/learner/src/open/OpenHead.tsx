import { color, font, numerals, space, touchTarget, type } from '@skillrx/tokens';
import { BackButton } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { OpenTitle } from './OpenTitle';

const STEPS = 3;

export interface OpenHeadProps {
  /** 1 to 3: stage, exam, time (the plan is the third's answer). None: `title` stands beside ←. */
  step?: number;
  title?: string;
  onBack?: () => void;
  backDisabled?: boolean;
}

/** The panel's top row at every size: ←, three bars and "2 of 3"; or ← and the step's name. */
export function OpenHead({ step, title, onBack, backDisabled }: OpenHeadProps) {
  if (!step && !title && !onBack) return null;
  return (
    <View style={[styles.row, !!onBack && styles.tall]}>
      {onBack ? <BackButton onPress={onBack} disabled={backDisabled} /> : null}
      {title ? <OpenTitle inline>{title}</OpenTitle> : null}
      {step ? (
        <View style={styles.steps} accessibilityRole="progressbar" accessibilityLabel={`Step ${step} of ${STEPS}`} aria-valuenow={step} aria-valuemin={1} aria-valuemax={STEPS}>
          {Array.from({ length: STEPS }, (_, i) => <View key={i} style={[styles.bar, i < step && styles.on]} />)}
          <Text style={styles.count}>{step} of {STEPS}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: type.caption.line, marginBottom: space.sm },
  tall: { minHeight: touchTarget, marginTop: -space.sm, marginBottom: 2 },
  steps: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  bar: { flex: 1, height: 6, borderRadius: 3, backgroundColor: color.line },
  on: { backgroundColor: color.teal },
  count: { marginLeft: space.xs, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
});
