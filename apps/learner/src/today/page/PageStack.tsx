import { color, font, type } from '@skillrx/tokens';
import type { TodayLayout } from '@skillrx/ui';
import { useRef, type ComponentRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View, type PointerEvent } from 'react-native';
import { type Arrival, NATIVE } from './arrive';
import { Bones } from './Bones';
import { type FrontNote, FrontPage, PAGE_EDGE } from './FrontPage';

/** Where the page stands in the window, for the page that grows from it. */
export type PageRef = { current: ComponentRef<typeof View> | null };

interface Props {
  note: FrontNote;
  /** The notes behind it: the last one read, and the next one to come. Null draws a page with no name. */
  before: { title: string; read: boolean } | null;
  after: { title: string } | null;
  at: TodayLayout;
  arrival: Arrival;
  pageRef: PageRef;
  onOpen: () => void;
}

/** How far the pages lean toward a mouse. */
const LEAN = { x: 14, y: 8 } as const;

/** Today's note lying open, with the week's others fanned behind it (ADR-0045). A tap on the page opens the note. */
export function PageStack({ note, before, after, at, arrival, pageRef, onOpen }: Props) {
  const lean = useRef(new Animated.ValueXY()).current;
  const box = useRef<ComponentRef<typeof View>>(null);
  const toward = (x: number, y: number) => Animated.spring(lean, { toValue: { x, y }, stiffness: 90, damping: 18, mass: 1, useNativeDriver: NATIVE }).start();
  const mouse =
    Platform.OS === 'web'
      ? {
          onPointerMove: (e: PointerEvent) => {
            const el = box.current as unknown as HTMLElement | null;
            if (!el || e.nativeEvent.pointerType !== 'mouse') return;
            const r = el.getBoundingClientRect();
            toward((0.5 - (e.nativeEvent.clientX - r.left) / r.width) * LEAN.x, (0.5 - (e.nativeEvent.clientY - r.top) / r.height) * LEAN.y);
          },
          onPointerLeave: () => toward(0, 0),
        }
      : null;
  const size = { width: at.page.width, height: at.page.height };
  const words = note.page?.lead.map((r) => r.text).join('').trim();
  const fan = (side: -1 | 1) => ({
    transform: [
      { translateX: arrival.fan.interpolate({ inputRange: [0, 1], outputRange: [0, side * at.page.width * 0.13] }) },
      { translateY: arrival.fan.interpolate({ inputRange: [0, 1], outputRange: [0, at.page.height * 0.08] }) },
      { rotate: arrival.fan.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${side * 7}deg`] }) },
    ],
  });
  return (
    <View ref={box} {...mouse} style={[styles.room, { height: at.room }]}>
      <Animated.View style={[size, { transform: lean.getTranslateTransform() }]}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Animated.View style={[styles.behind, fan(-1)]}>
            <Text allowFontScaling={false} numberOfLines={1} style={styles.name}>{before?.title ?? ' '}</Text>
            <Bones n={12} read={before?.read} />
          </Animated.View>
          <Animated.View style={[styles.behind, fan(1)]}>
            <Text allowFontScaling={false} numberOfLines={1} style={[styles.name, styles.right]}>{after?.title ?? ' '}</Text>
            <Bones n={12} />
          </Animated.View>
        </View>
        <Animated.View style={[size, { transform: [{ translateY: arrival.lift.interpolate({ inputRange: [0, 1], outputRange: [at.page.height * 0.4, 0] }) }, { rotate: arrival.lift.interpolate({ inputRange: [0, 1], outputRange: ['3deg', '0deg'] }) }] }]}>
          <View ref={pageRef} collapsable={false} style={styles.fill}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Open ${note.title}${words ? `. ${words}` : ''}`} onPress={onOpen} style={({ pressed }) => [styles.front, pressed && styles.pressed]}>
              <FrontPage note={note} at={at} arrival={arrival} />
            </Pressable>
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  room: { alignItems: 'center' },
  fill: { flex: 1 },
  behind: { ...StyleSheet.absoluteFill, ...PAGE_EDGE, paddingHorizontal: 18, paddingTop: 16, overflow: 'hidden', transformOrigin: 'center bottom' } as object,
  name: { fontFamily: font.heading, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
  right: { textAlign: 'right' },
  front: { flex: 1, ...PAGE_EDGE },
  pressed: { opacity: 0.94 },
});
