import type { Film, FilmVoice } from '@skillrx/contracts';
import { color, font, radius, readerTheme, type } from '@skillrx/tokens';
import type { UpdatesLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { lengthWords } from '../words';
import { FilmPlayer } from './FilmPlayer';
import { useFilm } from './useFilm';

const t = readerTheme.paper;

/**
 * The film an update opens with, its buttons, and "What changes for you" (`children`): one under the other on a phone,
 * beside the film on tablet and web.
 */
export function FilmHero({ film, layout, children }: { film: Film & { voice: FilmVoice | null }; layout: UpdatesLayout['article']; children: ReactNode }) {
  const play = useFilm(film);
  const width = layout.wide ? layout.upright : layout.width;
  const secs = Math.round(play.seconds.reduce((a, b) => a + b, 0));
  const { music, voice } = play.switches;
  const toggles = [
    { name: 'Music', on: music, press: () => play.change({ music: !music }) },
    ...(play.spoken ? [{ name: 'Voice', on: voice, press: () => play.change({ voice: !voice }) }] : []),
  ];
  return (
    <View style={[styles.box, layout.wide && styles.wide]}>
      <FilmPlayer film={film} width={width} play={play} />
      <View style={[styles.side, layout.wide && styles.sideWide]}>
        <View style={styles.row}>
          <Pressable accessibilityRole="button" onPress={play.toggle} style={({ pressed }) => [styles.button, styles.play, pressed && styles.pressed]}>
            <Text style={[styles.text, styles.onTeal]}>{play.playing ? 'Pause' : play.ended ? 'Play again' : `Play, ${lengthWords(secs)}`}</Text>
          </Pressable>
          {toggles.map((b) => (
            <Pressable key={b.name} accessibilityRole="switch" accessibilityLabel={b.name} accessibilityState={{ checked: b.on }} aria-checked={b.on} onPress={b.press} style={({ pressed }) => [styles.button, b.on && styles.on, pressed && styles.pressed]}>
              <Text style={[styles.text, !b.on && styles.off]}>{b.name === 'Voice' && b.on && !play.heard ? 'No voice now' : b.on ? `${b.name} on` : `${b.name} off`}</Text>
            </Pressable>
          ))}
        </View>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 14 },
  wide: { flexDirection: 'row', gap: 24, alignItems: 'center' },
  side: { gap: 18 },
  sideWide: { flex: 1, minWidth: 0 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  button: { minHeight: 44, paddingHorizontal: 14, borderRadius: radius.md, borderWidth: 1, borderColor: color.chevron, backgroundColor: t.surface, alignItems: 'center', justifyContent: 'center' },
  play: { backgroundColor: t.teal, borderColor: t.teal },
  on: { backgroundColor: t.tealTint, borderColor: t.teal },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: t.tealText },
  onTeal: { color: t.onAccent },
  off: { color: t.muted },
  pressed: { opacity: 0.8 },
});
