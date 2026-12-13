import { color, font, radius, touchTarget, type } from '@skillrx/tokens';
import { announceProps, TOAST_MS } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReaderTheme } from './theme';

const WEB = Platform.OS === 'web';
/** With a screen reader on (the apps), the action has to be found by swiping: the toast waits this long. */
const READER_MS = 20000;
type Focusable = { focus?: () => void; matches?: (selector: string) => boolean } | null;

/** One line that floats in the reader: the dark toast that says what was done, or the amber strip that says what was not. */
export interface NoteToastLine {
  kind: 'toast' | 'amber';
  /** Said first, in bold, on an amber strip ("Not kept.", "Not removed."). */
  lead?: string;
  text: string;
  /** Its one action ("Undo"). `byKeys`: pressed from the keyboard (the web). */
  action?: { label: string; onPress: (byKeys: boolean) => void };
  /** It does not go by itself (an Undo that did not go through). */
  stays?: boolean;
  /** What led to it was done from the keyboard (the web): the keyboard is put on its action. */
  keys?: boolean;
}

interface Props {
  line: NoteToastLine | null;
  /** It timed out. */
  onDone: () => void;
  /** Where it stands and how wide it is: its owner's (the reader's pill slot, the foot of My marks). */
  style?: StyleProp<ViewStyle>;
}

/**
 * The reader's toast (boards KeepSomePhone, KeepStatesAnswers, KeepStatesFaults): a dark line that says what was done,
 * with one action for about 6 seconds, or an amber strip that says what was not. It goes by itself unless it `stays`;
 * the timer waits while the pointer is on it or the keyboard is in it, and in the apps it waits longer while a screen
 * reader is on. Its owner keeps it on the page at all times (`line` null when nothing shows), so a screen reader hears
 * the line the moment it is written.
 */
export function NoteToast({ line, onDone, style }: Props) {
  const t = useReaderTheme();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused;
  const said = line ? (line.lead ? `${line.lead} ${line.text}` : line.text) : '';
  useEffect(() => {
    if (said && !WEB) AccessibilityInfo.announceForAccessibilityWithOptions(said, { queue: true });
  }, [said]);
  const [reader, setReader] = useState(false);
  useEffect(() => {
    if (WEB) return;
    void AccessibilityInfo.isScreenReaderEnabled().then(setReader);
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setReader);
    return () => sub.remove();
  }, []);
  const actionRef = useRef<ComponentRef<typeof View>>(null);
  const toKeys = !!line?.keys && !!line.action;
  useEffect(() => {
    if (toKeys) (actionRef.current as Focusable)?.focus?.();
  }, [toKeys, line]);
  const stays = !!line?.stays;
  const ms = reader && line?.action ? READER_MS : line?.kind === 'toast' && !line.action ? TOAST_MS.plain : TOAST_MS.withAction;
  useEffect(() => {
    if (!line || held || stays) return;
    const id = setTimeout(onDone, ms);
    return () => clearTimeout(id);
  }, [line, held, stays, ms, onDone]);
  useEffect(() => {
    if (line) return;
    setHovered(false);
    setFocused(false);
  }, [line]);
  // A move, not an enter: a toast that comes up under a pointer at rest (where the pill's button was) is not being pointed at.
  const hold = WEB
    ? ({ onPointerMove: () => setHovered(true), onPointerLeave: () => setHovered(false), onFocus: () => setFocused(true), onBlur: () => setFocused(false) } as object)
    : null;
  const amber = line?.kind === 'amber';
  const action = line?.action;
  return (
    <View pointerEvents={line ? 'auto' : 'none'} {...hold} style={line ? [amber ? styles.amber : styles.toast, amber ? { backgroundColor: t.amberTint, borderColor: t.amberLine } : { backgroundColor: t.float, borderColor: t.floatEdge, shadowColor: t.floatShadow, ...SHADOW }, style] : styles.idle}>
      <View {...announceProps('status', WEB)} style={line ? styles.words : null}>
        {line ? (
          <Text style={amber ? [styles.amberText, { color: t.amberText }] : [styles.toastText, { color: t.onFloat }]}>
            {line.lead ? <Text style={styles.lead}>{line.lead} </Text> : null}
            {line.text}
          </Text>
        ) : null}
      </View>
      {action ? (
        <Pressable ref={actionRef} accessibilityRole="button" onPress={() => action.onPress(WEB && !!(actionRef.current as Focusable)?.matches?.(':focus-visible'))} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <Text style={amber ? [styles.amberAction, { color: t.amberText }] : styles.toastAction}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** As every pill and toast that floats over the note; given in one object (a split shadow loses its offset on the web). */
const SHADOW = { shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } } as const;

const styles = StyleSheet.create({
  toast: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4, borderWidth: 1, borderRadius: radius.lg, elevation: 10 },
  amber: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 4, borderWidth: 1, borderRadius: radius.md - 2 },
  /** Nothing showing: the live region stays, takes no room and draws nothing. */
  idle: { width: 1, height: 1, overflow: 'hidden', opacity: 0 },
  words: { flex: 1, minWidth: 0, paddingVertical: 4 },
  toastText: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  amberText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  lead: { fontFamily: font.uiSemibold },
  action: { minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  toastAction: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.asideActive },
  amberAction: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  pressed: { opacity: 0.7 },
});
