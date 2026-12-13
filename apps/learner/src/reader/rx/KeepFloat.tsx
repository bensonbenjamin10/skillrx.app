import { color, font, radius, touchTarget, type } from '@skillrx/tokens';
import { announceProps, READER_ASIDES, TOAST_MS, useReaderLayout } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import type { KeepFloating } from './useKeep';

const WEB = Platform.OS === 'web';
/** The toast's edge from the screen's on a phone (board KeepSomePhone). */
const PHONE_SIDE = 16;
/** With a screen reader on (the apps), Undo has to be found by swiping: the toast waits this long. */
const READER_MS = 20000;
type Focusable = { focus?: () => void; matches?: (selector: string) => boolean } | null;

interface Props {
  floating: KeepFloating | null;
  /** It timed out, or its action was used. */
  onDone: () => void;
  /** `byKeys`: pressed from the keyboard (the web). */
  onUndo: (undo: NonNullable<KeepFloating['undo']>, byKeys: boolean) => void;
  /** Rx's strip is a card in the reading column (a tablet, the web): this is as wide as that card. On a phone it is the screen less 16 a side. */
  column: boolean;
  /** Rx's strip is under it with 8 px of clear space of its own: this sits that much lower, 12 px above the strip. */
  lift: boolean;
}

/**
 * What floats over the foot of the note after "Keep them" (boards KeepSomePhone, KeepStatesAnswers, KeepStatesFaults):
 * the dark toast that counts what was kept, with Undo for about 6 seconds; or, where Rx's strip is gone and cannot
 * carry the line, the amber strip ("Not kept…", "Not undone…"). As wide as Rx's strip at every size, so it hides
 * whole lines and never part of one. It goes by itself, except "Not undone", which stays until Undo works or the
 * doctor leaves the note; the timer waits while the pointer is on it or the keyboard is in it. After a keep asked from
 * the keyboard (the web) the keyboard is put on Undo, which is far from the strip in the page's order; in the apps the
 * toast waits longer while a screen reader is on. It is in the reader's pill slot at all times (empty when nothing
 * shows), so a screen reader hears the line the moment it is written.
 */
export function KeepFloat({ floating, onDone, onUndo, column, lift }: Props) {
  const t = useReaderTheme();
  const { contentWidth, markLane } = useReaderLayout();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const held = hovered || focused;
  const said = floating ? (floating.kind === 'amber' ? `${floating.lead} ${floating.text}` : floating.text) : '';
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
  const undoRef = useRef<ComponentRef<typeof View>>(null);
  const toKeys = floating?.kind === 'toast' && floating.keys && !!floating.undo;
  useEffect(() => {
    if (toKeys) (undoRef.current as Focusable)?.focus?.();
  }, [toKeys, floating]);
  const stays = floating?.kind === 'amber' && floating.stays;
  const ms = reader && floating?.undo ? READER_MS : floating?.kind === 'toast' && !floating.undo ? TOAST_MS.plain : TOAST_MS.withAction;
  useEffect(() => {
    if (!floating || held || stays) return;
    const id = setTimeout(onDone, ms);
    return () => clearTimeout(id);
  }, [floating, held, stays, ms, onDone]);
  useEffect(() => {
    if (floating) return;
    setHovered(false);
    setFocused(false);
  }, [floating]);
  const hold = WEB
    ? ({ onPointerEnter: () => setHovered(true), onPointerLeave: () => setHovered(false), onFocus: () => setFocused(true), onBlur: () => setFocused(false) } as object)
    : null;
  const width = column ? { width: Math.min(contentWidth, READER_ASIDES.rxDock), maxWidth: '100%' as const } : { alignSelf: 'stretch' as const, marginLeft: PHONE_SIDE - markLane, marginRight: PHONE_SIDE };
  const amber = floating?.kind === 'amber';
  const undo = floating?.undo;
  return (
    <View pointerEvents={floating ? 'auto' : 'none'} {...hold} style={floating ? [amber ? styles.amber : styles.toast, width, amber ? { backgroundColor: t.amberTint, borderColor: t.amberLine } : { backgroundColor: t.float, borderColor: t.floatEdge, shadowColor: t.floatShadow, ...SHADOW }, lift && styles.lift] : styles.idle}>
      <View {...announceProps('status', WEB)} style={floating ? styles.words : null}>
        {floating ? (
          <Text style={amber ? [styles.amberText, { color: t.amberText }] : [styles.toastText, { color: t.onFloat }]}>
            {floating.kind === 'amber' ? <Text style={styles.lead}>{floating.lead} </Text> : null}
            {floating.text}
          </Text>
        ) : null}
      </View>
      {undo ? (
        <Pressable ref={undoRef} accessibilityRole="button" onPress={() => onUndo(undo, WEB && !!(undoRef.current as Focusable)?.matches?.(':focus-visible'))} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
          <Text style={amber ? [styles.amberAction, { color: t.amberText }] : styles.toastAction}>Undo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** As every pill and toast that floats over the note; given in one object (a split shadow loses its offset on the web). */
const SHADOW = { shadowOpacity: 1, shadowRadius: 20, shadowOffset: { width: 0, height: 6 } } as const;

const styles = StyleSheet.create({
  toast: { marginTop: 8, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4, borderWidth: 1, borderRadius: radius.lg, elevation: 10 },
  amber: { marginTop: 8, minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 4, borderWidth: 1, borderRadius: radius.md - 2 },
  lift: { marginBottom: -8 },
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
