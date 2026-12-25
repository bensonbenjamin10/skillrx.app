import type { ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { READER_LINE } from './readerBar';

interface Props {
  /** The bar's height, without the line under it. */
  height: number;
  /** How far up it stands now: 0, or -`height` while she reads down. */
  slide: Animated.Value;
  hidden: boolean;
  background: string;
  /** The bar: back, where she is, its buttons. */
  children: ReactNode;
  /** The section line, at the bar's foot: with the bar away it stands at the top of the page. */
  line?: ReactNode;
  focus: { onFocus: (e: { target: unknown }) => void; onBlur: () => void };
}

/**
 * The reader's bar over the note (ADR-0035 §4). The note scrolls under it and nothing moves as it goes or returns. It
 * slides up out of the page, never over the status bar, and leaves the section line at the top. Away, it takes no touch;
 * the web's keyboard still reaches it, which brings it back.
 */
export function ReaderBar({ height, slide, hidden, background, children, line, focus }: Props) {
  return (
    <View pointerEvents="box-none" style={[styles.clip, { height: height + READER_LINE }]}>
      <Animated.View pointerEvents={hidden ? 'none' : 'auto'} {...(focus as object)} style={[styles.bar, { height: height + READER_LINE, backgroundColor: background, transform: [{ translateY: slide }] }]}>
        <View style={{ height }}>{children}</View>
        <View style={styles.line}>{line}</View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 2, overflow: 'hidden' },
  bar: { justifyContent: 'flex-end' },
  line: { height: READER_LINE },
});
