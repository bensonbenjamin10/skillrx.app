import type { OnboardingOptions, PathProfile, SegmentId } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ChoiceCard } from '../onboarding/ChoiceCard';
import { YearPicker } from '../onboarding/YearPicker';
import { stageDetail } from './model';

interface Props {
  options: OnboardingOptions;
  /** The goal shown: the server's preview of the change, or the saved goal. */
  shown: PathProfile;
  /**
   * The saved goal: a resident sees their year only when they tap Resident again (board "Switch"), and a doctor who
   * goes back to their saved stage gets their saved year back instead of being asked again.
   */
  saved: PathProfile;
  segment: SegmentId | null;
  year: number | null;
  onStage: (segment: SegmentId, year: number | null, hasYear: boolean) => void;
}

/**
 * "Where do you stand right now?" (board "Switch"): the four stages, the chosen one with the doctor's detail. The year of
 * residency shows for a doctor switching into residency, or for a resident who taps Resident to change their year.
 */
export function StageChoices({ options, shown, saved, segment, year, onStage }: Props) {
  const [yearOpen, setYearOpen] = useState(false);
  const chosen = options.segments.find((s) => s.id === segment);
  const showYear = !!chosen?.hasResidencyYear && (segment !== saved.segment || yearOpen);
  const detail = shown.segment === segment ? stageDetail(options, shown) : null;
  return (
    <View style={styles.cards} accessibilityRole="radiogroup" accessibilityLabel="Where you stand right now">
      {options.segments.map((s) => (
        <ChoiceCard
          key={s.id}
          plain
          title={s.title}
          subtitle={s.id === segment && detail ? `${s.subtitle} · ${detail}` : s.subtitle}
          selected={s.id === segment}
          onPress={() => {
            if (s.id === segment && s.hasResidencyYear) return setYearOpen(true);
            onStage(s.id, yearFor(s.id, shown, saved), s.hasResidencyYear);
          }}
        />
      ))}
      {chosen && showYear ? <YearPicker value={year} onChange={(y) => onStage(chosen.id, y, true)} /> : null}
    </View>
  );
}

/** The year a stage starts with: the saved one going back to the saved stage, else the one shown for it, else none. */
const yearFor = (id: SegmentId, shown: PathProfile, saved: PathProfile): number | null =>
  id === saved.segment ? saved.residencyYear : id === shown.segment ? shown.residencyYear : null;

const styles = StyleSheet.create({ cards: { gap: space.sm + 2 } });
