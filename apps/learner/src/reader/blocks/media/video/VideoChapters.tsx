import { font, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../../theme';
import { clock } from './videoTime';

interface Chapter {
  id: string;
  from: number;
  to: number;
  title: string;
}

/**
 * A video's chapters under it (boards "Reader with media: video"): its start time and title; a tap plays the video from
 * there. A clip's are headed "In this clip" (R1-159); the one playing now is lit teal (board ClipStates "Chapters"). Offline they stay as the video's outline, greyed, and do nothing.
 */
export function VideoChapters({ chapters, inset, disabled, onPlay, heading = 'Chapters', current = null }: { chapters: readonly Chapter[]; inset: number; disabled: boolean; onPlay: (c: Chapter) => void; heading?: string; current?: string | null }) {
  const t = useReaderTheme();
  if (!chapters.length) return null;
  return (
    <View style={[styles.wrap, { paddingHorizontal: inset }]}>
      <Text accessibilityRole="header" style={[styles.label, { color: t.muted }]}>{heading}</Text>
      {chapters.map((c) => (
        <Pressable
          key={c.id}
          accessibilityRole="button"
          accessibilityLabel={`Play from ${clock(c.from)}: ${c.title}`}
          accessibilityState={{ disabled, selected: c.id === current }}
          disabled={disabled}
          onPress={() => onPlay(c)}
          style={({ pressed }) => [styles.row, (pressed || c.id === current) && { backgroundColor: t.tealTint }]}
        >
          <Text style={[styles.time, { color: disabled ? t.muted : t.tealText }]}>{clock(c.from)}</Text>
          <Text style={[styles.title, { color: disabled ? t.muted : t.ink }]}>{c.title}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 2 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, paddingVertical: 4 },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 10, borderRadius: 10 },
  time: { width: 40, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, fontVariant: ['tabular-nums'] },
  title: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
