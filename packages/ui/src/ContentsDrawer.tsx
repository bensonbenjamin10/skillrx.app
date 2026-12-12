import { color, font, touchTarget, type } from '@skillrx/tokens';
import { createContext, useContext, useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { AccessibilityInfo, BackHandler, findNodeHandle, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

/** Opens the note's contents as a drawer: given by `ReaderScreen` where the section list is not beside the column. */
export const ReaderContents = createContext<(() => void) | null>(null);
/** The top bar's Contents button calls this; null where the section list is already on screen (or on a phone). */
export const useReaderContents = (): (() => void) | null => useContext(ReaderContents);

/** The drawer's width: the board's 360, never more than the window less a strip of the note. */
export const CONTENTS_DRAWER_WIDTH = 360;

export interface ContentsDrawerProps {
  open: boolean;
  onClose: () => void;
  /** The section list (it closes the drawer when a section is picked). */
  children: ReactNode;
  /** The page colour of the reading theme, the colours of its scrim, lines and the ✕. */
  background: string;
  scrim: string;
  edge?: string;
  ink?: string;
}

const web = Platform.OS === 'web';

/**
 * The note's contents over the note (board ReaderPortraitContents, ADR-0013): a drawer from the right, on the side of
 * its button, over a scrim. Picking a section, the ✕, a tap on the scrim, Escape (web) or Back (Android) closes it.
 * Opening moves focus into it; the note under it does not move, so the doctor's place holds.
 */
export function ContentsDrawer({ open, onClose, children, background, scrim, edge = color.border, ink = color.ink }: ContentsDrawerProps) {
  const panel = useRef<ComponentRef<typeof View>>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!open) return;
    if (web) {
      (panel.current as unknown as HTMLElement | null)?.querySelector<HTMLElement>('[role="button"], button, a[href]')?.focus?.();
      if (typeof document === 'undefined') return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key !== 'Escape') return;
        e.preventDefault();
        close.current();
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
    const tag = findNodeHandle(panel.current);
    if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      close.current();
      return true;
    });
    return () => back.remove();
  }, [open]);
  if (!open) return null;
  return (
    <View style={StyleSheet.absoluteFill}>
      <Pressable onPress={onClose} accessible={false} focusable={false} importantForAccessibility="no" style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]} />
      <View
        ref={panel}
        accessibilityViewIsModal
        {...(web ? { role: 'dialog' as const, 'aria-modal': true, 'aria-label': 'Contents' } : { accessibilityLabel: 'Contents' })}
        style={[styles.panel, { backgroundColor: background, borderLeftColor: edge }]}
      >
        <View style={styles.head}>
          <Text accessibilityRole="header" style={[styles.title, { color: ink }]}>
            Contents
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Close contents" onPress={onClose} style={styles.x}>
            <Text style={[styles.xText, { color: ink }]}>✕</Text>
          </Pressable>
        </View>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: CONTENTS_DRAWER_WIDTH,
    maxWidth: '85%',
    borderLeftWidth: 1,
    paddingTop: 12,
    shadowColor: color.ink,
    shadowOpacity: 0.16,
    shadowRadius: 20,
    shadowOffset: { width: -6, height: 0 },
    elevation: 8,
  },
  head: { flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 8, paddingBottom: 8 },
  title: { flex: 1, fontFamily: font.headingBold, fontSize: type.lead.size, lineHeight: type.lead.line },
  x: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  xText: { fontFamily: font.ui, fontSize: type.lead.size },
});
