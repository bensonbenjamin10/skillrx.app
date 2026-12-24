import { font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { LISTEN_CHROME } from './chrome';
import { KeyHints } from './KeyHints';
import { MicIcon } from './MicIcon';
import { RxSays } from './RxSays';

interface Props {
  /** Rx's line: the check's prompt, what was heard, or a miss. */
  line: string;
  /** What was heard is said back: Not what I said | Yes. */
  confirm: boolean;
  /** The microphone is listening (only where a recogniser is bound). */
  mic: boolean;
  onYes: () => void;
  onNo: () => void;
  onSkip: () => void;
  onShowAnswer: () => void;
  onStop: () => void;
}

/**
 * The player while the voice waits at a quick check (boards ListenCheckPhone, ListenCheckPortrait, ListenCheckTablet,
 * ListenCheckStates): Rx's line, then Skip · Show answer · (the microphone, while it listens) · Stop listening; with
 * "Not what I said | Yes" over them when a spoken answer is said back. The check itself is answered in the note's card,
 * by a tap, as in reading. On a phone it spans the foot; on tablet and web it is the reading column's width. Its
 * padding and, on the web, the room of the key row match the player's, so the bar's bottom edge stays where the
 * player's was (UX U10). With a screen reader on, focus goes to Skip as the bar opens (review L3).
 */
export function CheckBar({ line, confirm, mic, onYes, onNo, onSkip, onShowAnswer, onStop }: Props) {
  const t = useReaderTheme();
  const { layoutClass, contentWidth, marginLeft } = useReaderLayout();
  const phone = layoutClass === 'phone';
  const edge = { borderColor: t.floatPressed };
  const label = [styles.label, { color: t.onFloat }];
  const first = useRef<ComponentRef<typeof Pressable>>(null);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    void AccessibilityInfo.isScreenReaderEnabled().then((on) => {
      const node = on && first.current ? findNodeHandle(first.current) : null;
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    });
  }, []);
  const bar = (
    <View accessibilityRole="toolbar" accessibilityLabel="Quick check" style={[phone ? styles.phone : [styles.wide, LISTEN_CHROME.shadow, { width: contentWidth, shadowColor: t.floatShadow }], { backgroundColor: t.float }]}>
      <RxSays line={line} />
      {confirm ? (
        <View style={styles.row}>
          <Pressable accessibilityRole="button" onPress={onNo} style={[styles.outlined, styles.half, edge]}>
            <Text style={label}>Not what I said</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onYes} style={[styles.outlined, styles.half, { backgroundColor: t.teal, borderColor: t.teal }]}>
            <Text style={[styles.label, { color: t.onAccent }]}>Yes</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.row}>
        <Pressable ref={first} accessibilityRole="button" accessibilityLabel="Skip this check" onPress={onSkip} style={styles.text}>
          <Text style={label}>Skip</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={onShowAnswer} style={styles.text}>
          <Text style={label}>Show answer</Text>
        </Pressable>
        <View style={styles.flex} />
        {mic ? (
          <View accessible accessibilityLabel="Listening for your answer" style={[styles.mic, { backgroundColor: t.onFloat }]}>
            <MicIcon color={t.float} />
          </View>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Stop listening" onPress={onStop} style={[styles.outlined, edge]}>
          <Text style={label}>Stop listening</Text>
        </Pressable>
      </View>
    </View>
  );
  if (phone) return bar;
  return (
    <View style={[styles.wideSlot, { marginLeft }]}>
      {bar}
      {Platform.OS === 'web' ? (
        <View style={[{ width: contentWidth }, styles.hidden]} pointerEvents="none">
          <KeyHints ask />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  phone: { paddingHorizontal: space.lg, paddingTop: space.md, paddingBottom: space.lg, gap: space.md, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl },
  wideSlot: { alignItems: 'flex-start', paddingBottom: space.lg },
  wide: { padding: space.md, gap: space.md, borderRadius: radius.xl },
  // The key row's room, never drawn: the bar's foot sits where the player's does.
  hidden: { opacity: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  flex: { flex: 1, minWidth: 0 },
  half: { flex: 1 },
  outlined: { minHeight: touchTarget, paddingHorizontal: space.md, borderWidth: 1, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { minHeight: touchTarget, justifyContent: 'center' },
  mic: { width: touchTarget, height: touchTarget, borderRadius: touchTarget / 2, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
