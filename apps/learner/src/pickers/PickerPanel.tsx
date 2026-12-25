import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { BackButton } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useBackCloses } from '../library/book/useBackCloses';
import { FOCUSABLE, NO_RING } from '../me/deletion/useFocusOnArrival';
import { useHistoryCloses } from '../nav/useHistoryCloses';
import { useListFocus } from './useListFocus';
import { FindField } from './FindField';

interface Props {
  title: string;
  onClose: () => void;
  /** Its search box, for a list too long to read at a glance. */
  find?: { hint: string; value: string; onChange: (v: string) => void };
  /** Chips that narrow the list, held under the search. */
  chips?: ReactNode;
  children: ReactNode;
  /** What this list stands in closes on the browser's Back by itself. */
  backHeld?: boolean;
}

/**
 * A choice's full list, in place of the step that asked for it (ADR-0042 point 5): ← and its name, the search and its
 * chips held at the top, the list scrolling under them. Back and Escape return without a change.
 */
export function PickerPanel({ title, onClose, find, chips, children, backHeld = false }: Props) {
  useBackCloses(true, onClose);
  useHistoryCloses(!backHeld, onClose);
  const heading = useListFocus(!!find);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return;
      e.stopPropagation();
      document.addEventListener('keyup', up, true);
      close.current();
    };
    // Closed as the key comes down; its way up is held too, or the screen this list stands in (a Modal) would close.
    const up = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      document.removeEventListener('keyup', up, true);
    };
    document.addEventListener('keydown', key, true);
    return () => document.removeEventListener('keydown', key, true);
  }, []);
  // A new search starts at the top of its list.
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  useEffect(() => list.current?.scrollTo({ y: 0, animated: false }), [find?.value]);
  return (
    <View style={styles.fill}>
      <View style={styles.top}>
        <View style={styles.head}>
          <BackButton onPress={onClose} />
          <Text ref={heading} {...FOCUSABLE} accessibilityRole="header" aria-level={1} style={[styles.title, NO_RING]}>{title}</Text>
        </View>
        {find ? <FindField {...find} /> : null}
        {chips}
      </View>
      <ScrollView ref={list} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" style={styles.scroll} contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, minHeight: 0 },
  top: { paddingBottom: space.md, borderBottomWidth: 1, borderBottomColor: color.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: touchTarget },
  title: { flex: 1, fontFamily: font.heading, fontSize: type.paneTitle.size, lineHeight: type.paneTitle.line, color: color.ink },
  scroll: { flex: 1, marginHorizontal: -space.sm },
  content: { paddingHorizontal: space.sm, paddingTop: space.xs, paddingBottom: space.xxxl },
});
