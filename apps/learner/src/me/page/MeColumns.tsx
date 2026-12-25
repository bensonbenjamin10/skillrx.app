import { color, font, space, type } from '@skillrx/tokens';
import { Button, useMeLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { KeptTiles } from './KeptTiles';
import { MeSection } from './MeSection';
import { MeWeek } from './MeWeek';
import { orderParts, trackOf, weekTiles, type Part } from './model';
import { PartRow } from './PartRow';
import { SettingsList } from './SettingsList';
import { TrackCard } from './TrackCard';
import type { MeData } from './useMe';

interface Props {
  data: MeData;
  parts: readonly Part[];
  onGoal: () => void;
  onPlans: () => void;
  onList: (list: 'marks' | 'wrong' | 'parts') => void;
  onPart: (p: Part) => void;
  /** Asks again for what could not be read. */
  onRetry: () => void;
}

const GOAL_GONE = { title: 'Choose a goal', late: true, line: 'Part of your goal is no longer offered. Choose again and Rx re-plans your path; your reading and cards stay.', at: null, ends: [] } as const;

/** Me's blocks in the columns the window has: how the plan stands and what she did, her book, her settings. */
export function MeColumns({ data, parts, onGoal, onPlans, onList, onPart, onRetry }: Props) {
  const { columns, gapX, gapY, parts: shown } = useMeLayout();
  const { plan, today } = data;
  const first = orderParts(parts, 'furthest').slice(0, shown);
  const stands = (
    <>
      <TrackCard track={plan ? trackOf(plan) : GOAL_GONE} onGoal={onGoal} />
      {today ? <MeWeek tiles={weekTiles(today, plan)} /> : null}
      <KeptTiles kept={data.kept} cardsDue={data.cardsDue} onList={onList} onRetry={onRetry} />
    </>
  );
  const book = !plan ? null : parts.length ? (
    <MeSection title="By part" all={parts.length > first.length ? { label: `See all ${parts.length}`, onPress: () => onList('parts') } : null}>
      {first.map((p) => <PartRow key={p.title} part={p} onPress={() => onPart(p)} />)}
    </MeSection>
  ) : (
    <MeSection title="By part">
      <Text style={styles.soon}>Your book is on the way. Its parts show here the day it opens.</Text>
      <Button size="md" variant="secondary" label="Read another specialty for now" onPress={onGoal} style={styles.other} />
    </MeSection>
  );
  const settings = <SettingsList data={data} onPlans={onPlans} />;
  const split: ReactNode[] = columns === 3 && book ? [stands, book, settings] : columns > 1 ? [stands, <>{book}{settings}</>] : [<>{stands}{book}{settings}</>];
  return (
    <View style={[columns > 1 && styles.row, { gap: gapX }]}>
      {split.map((c, i) => <View key={i} style={[columns > 1 && styles.column, { gap: gapY }]}>{c}</View>)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  column: { flex: 1, minWidth: 0 },
  soon: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  other: { marginTop: space.md },
});
