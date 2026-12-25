import { color, font, openNotes, space, type } from '@skillrx/tokens';
import { useMeLayout } from '@skillrx/ui';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { OPEN_MARK, OpenMark } from '../../open/OpenMark';
import { setArrived, setLanded, useSceneMood } from '../../open/scene/moods';
import { NotesScene } from '../../open/scene/NotesScene';

const MOOD = { dawn: 0.35, pace: 0.8 } as const;
/** Pulled down, the page shows the band's own colour above it, never a white gap. */
const ABOVE = 600;

/** The opening's moving notes at the head of Me. `front`: this page is the one seen; behind another it rests. */
export function MeBand({ front }: { front: boolean }) {
  const { band, markLeft, markTop, stage, width } = useMeLayout();
  useEffect(() => {
    // No splash plays here: the notes are up at once.
    setArrived();
    setLanded();
  }, []);
  useSceneMood(MOOD, front);
  return (
    <View style={[styles.band, { height: band }]}>
      <View style={styles.above} />
      <View style={styles.scene}>
        <NotesScene running={front} band={{ width, height: band, stage }} />
      </View>
      <View style={[styles.brand, { left: markLeft, top: markTop }]}>
        <OpenMark />
        <Text style={styles.name}>SkillRx</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: openNotes.night[1] },
  above: { position: 'absolute', left: 0, right: 0, bottom: '100%', height: ABOVE, backgroundColor: openNotes.night[0] },
  scene: { flex: 1, overflow: 'hidden' },
  brand: { position: 'absolute', flexDirection: 'row', alignItems: 'center', gap: space.sm + 2 },
  name: { fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: OPEN_MARK, color: color.onAccent },
});
