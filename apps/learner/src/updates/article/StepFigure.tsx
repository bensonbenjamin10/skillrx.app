import type { UpdateBlock } from '@skillrx/contracts';
import { color, font, readerTheme, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SceneView } from '../drawing/SceneView';
import { useSteps } from '../drawing/useSteps';
import { useSpoken } from '../useSpoken';
import { StepWords } from './StepWords';

const t = readerTheme.paper;
/** How long each step stays while it plays (the approved board's). */
const EVERY_MS = 2200;

/** An animation in the update (board ArticlePhone): the drawing, the step's words, Play and a button for each step. */
export function StepFigure({ block, width }: { block: Extract<UpdateBlock, { type: 'animation' }>; width: number }) {
  const { scene, steps } = block;
  const play = useSteps(steps.length, EVERY_MS, true);
  const now = steps[play.step]!;
  // The first step is read with the page; from then on, each as it comes.
  useSpoken(play.playing || play.step > 0 ? `${now.title}. ${now.line}` : null);
  const inner = width - 2;
  const label = play.playing ? 'Pause' : play.last ? 'Play again' : 'Play';
  return (
    <View style={styles.card}>
      <SceneView scene={scene} step={steps[play.step]!} width={inner} height={Math.round((inner * scene.h) / scene.w)} />
      <View style={styles.foot}>
        <StepWords steps={steps} step={play.step} />
        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${label}, animation`} onPress={play.toggle} style={({ pressed }) => [styles.play, pressed && styles.pressed]}>
            <Text style={styles.playText}>{label}</Text>
          </Pressable>
          <View style={styles.steps}>
            {steps.map((s, i) => {
              const on = i === play.step;
              return (
                <Pressable
                  key={i}
                  accessibilityRole="button"
                  accessibilityLabel={`Step ${i + 1}: ${s.title}`}
                  accessibilityState={{ selected: on }}
                  aria-current={on ? 'step' : undefined}
                  onPress={() => play.go(i)}
                  style={({ pressed }) => [styles.step, on && styles.stepOn, pressed && styles.pressed]}
                >
                  <Text style={[styles.stepText, on && styles.stepTextOn]}>{i + 1}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 4, backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  foot: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 10 },
  play: { height: 44, minWidth: 104, paddingHorizontal: 16, borderRadius: 12, backgroundColor: t.teal, alignItems: 'center', justifyContent: 'center' },
  playText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: t.onAccent },
  steps: { flexDirection: 'row', gap: 8, marginLeft: 'auto' },
  step: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: color.chevron, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' },
  stepOn: { backgroundColor: t.teal, borderColor: t.teal },
  stepText: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: t.ink },
  stepTextOn: { color: t.onAccent },
  pressed: { opacity: 0.8 },
});
