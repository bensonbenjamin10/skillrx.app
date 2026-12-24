import type { LibraryPart } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { CloseButton, SideDrawer, useAppLayout } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AnchoredCard } from './AnchoredCard';
import { partTitle } from './show';

interface Props {
  part: LibraryPart;
  open: boolean;
  onClose: () => void;
  /** The section the doctor is in ("You're here"). */
  here: number | null;
  onSection: (n: number) => void;
  onPart: (n: number) => void;
  anchor?: RefObject<ComponentRef<typeof View> | null>;
  /** Beside the parts: a card under its button, over the notes. On one pane, a drawer from the right. */
  card: boolean;
}

/** Wide enough for two-line section names; a strip of the page always shows beside it. */
const DRAWER_MAX = 420;
const PAGE_STRIP = 50;
const DRAWER_CARD = 360;

/**
 * Sections, from the right (boards LibSectionsPhone, LibSectionsPortrait, LibPartSwitchPhone; rules 3 and 7, like the
 * reader's Contents upright): the part's sections with their counts and chapters, "You're here" and "Today"; its head
 * is the part switcher ("PART 5 OF 20"), which lists every part with how much of it is read. A part with no sections
 * opens on the parts. Beside the parts it is a card under its button, over the notes (board LibSectionsTablet).
 */
export function SectionsDrawer({ part, open, onClose, here, onSection, onPart, anchor, card }: Props) {
  const l = useAppLayout();
  const two = card;
  const width = two ? DRAWER_CARD : Math.min(DRAWER_MAX, l.contentWidth + 2 * l.gutter - PAGE_STRIP);
  const [switching, setSwitching] = useState(part.sections.length === 0);
  const heading = useRef<ComponentRef<typeof Pressable>>(null);
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  // Opens on "You're here" (rule 7), or on the part itself in the switcher.
  const placeAt = (y: number) => list.current?.scrollTo({ y: Math.max(0, y - 80), animated: false });
  useEffect(() => {
    if (open) setSwitching(part.sections.length === 0);
  }, [open, part.sections.length]);
  const at = part.parts.findIndex((p) => p.number === part.number);
  const numbered = part.parts.filter((p) => p.number > 0).length;
  const label = `Sections of ${partTitle(part)}`;
  const body = (
    <>
      <View style={styles.head}>
        <Pressable
          ref={heading}
          accessibilityRole="button"
          accessibilityState={{ expanded: switching }}
          accessibilityLabel={`${part.number > 0 ? `Part ${part.number} of ${numbered}, ` : ''}${partTitle(part)}. ${switching ? 'Hide the parts' : 'Choose another part'}`}
          onPress={() => setSwitching((s) => !s)}
          style={[styles.switcher, switching && styles.switcherOn]}
        >
          <View style={styles.fill}>
            {part.number > 0 ? <Text style={styles.eyebrow}>{`PART ${part.number} OF ${numbered}`}</Text> : null}
            <Text style={styles.switchTitle} numberOfLines={1}>{partTitle(part)}</Text>
          </View>
          <View style={[styles.caret, switching ? styles.up : styles.down]} />
        </Pressable>
        <View style={styles.x}>
          <CloseButton onPress={onClose} accessibilityLabel="Close sections" inset={0} />
        </View>
      </View>
      <ScrollView ref={list} style={two ? styles.shrink : styles.fill} contentContainerStyle={styles.list}>
        {switching
          ? part.parts.map((p, i) => {
              const mine = i === at;
              return (
                <Pressable key={p.number} onLayout={mine ? (e) => placeAt(e.nativeEvent.layout.y) : undefined} accessibilityRole="button" accessibilityState={{ selected: mine }} accessibilityLabel={`${p.number > 0 ? `Part ${p.number}, ` : ''}${partTitle(p)}. ${p.read} of ${p.notes} read.`} onPress={() => (mine ? setSwitching(false) : onPart(p.number))} style={({ pressed }) => [styles.row, mine && styles.chosen, pressed && styles.pressed]}>
                  <View style={styles.tile}><Text style={styles.tileText}>{p.number > 0 ? p.number : '–'}</Text></View>
                  <View style={styles.fill}>
                    <Text style={styles.title}>{partTitle(p)}</Text>
                    <Text style={styles.line}>{`${p.read} of ${p.notes} read`}</Text>
                  </View>
                  {mine ? <View style={styles.tick} /> : null}
                </Pressable>
              );
            })
          : part.sections.map((s) => {
              const mine = s.number === here;
              const today = part.today?.section === s.number;
              return (
                <Pressable key={s.number} onLayout={mine ? (e) => placeAt(e.nativeEvent.layout.y) : undefined} accessibilityRole="button" accessibilityLabel={`Section ${s.number}, ${s.title}. ${s.counts.read} of ${s.counts.notes} read, chapters ${s.from} to ${s.to}.${mine ? ' You’re here.' : ''}${today ? ' Today’s topic is here.' : ''}`} onPress={() => onSection(s.number)} style={({ pressed }) => [styles.row, mine && styles.chosen, pressed && styles.pressed]}>
                  <Text style={styles.number}>{s.number}</Text>
                  <View style={styles.fill}>
                    <Text style={styles.title}>{s.title}</Text>
                    <Text style={styles.line}>{`${s.counts.read} of ${s.counts.notes} read · Ch ${s.from}–${s.to}`}</Text>
                    {mine || today ? (
                      <View style={styles.chips}>
                        {mine ? <Text style={[styles.chip, styles.hereChip]}>You’re here</Text> : null}
                        {today ? <Text style={[styles.chip, styles.todayChip]}>Today</Text> : null}
                      </View>
                    ) : null}
                  </View>
                </Pressable>
              );
            })}
      </ScrollView>
    </>
  );
  return two ? (
    <AnchoredCard open={open} onClose={onClose} label={label} width={width} anchor={anchor} heading={heading}>
      {body}
    </AnchoredCard>
  ) : (
    <SideDrawer open={open} onClose={onClose} label={label} width={width} background={color.surface} scrim={color.scrim} anchor={anchor as never /* packages/ui's own copy of react-native's types */} heading={heading}>
      {body}
    </SideDrawer>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  shrink: { flexGrow: 0, flexShrink: 1 },
  x: { width: touchTarget, height: touchTarget },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.lg, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: color.border },
  switcher: { flex: 1, minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.md, paddingVertical: space.xs, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg },
  switcherOn: { borderColor: color.teal, borderWidth: 2, paddingHorizontal: space.md - 1 },
  eyebrow: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, color: color.tealText },
  switchTitle: { fontFamily: font.heading, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  caret: { width: 8, height: 8, borderRightWidth: 1.6, borderBottomWidth: 1.6, borderColor: color.ink, marginRight: space.xs },
  down: { marginTop: -4, transform: [{ rotate: '45deg' }] },
  up: { marginTop: 4, transform: [{ rotate: '-135deg' }] },
  list: { paddingVertical: space.sm },
  row: { minHeight: touchTarget + 12, flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: space.md, paddingHorizontal: space.lg, borderLeftWidth: 3, borderLeftColor: 'transparent' },
  chosen: { backgroundColor: color.tealTint, borderLeftColor: color.teal },
  pressed: { opacity: 0.7 },
  number: { width: 24, fontFamily: font.heading, fontSize: type.label.size, lineHeight: type.body.line, color: color.tealText },
  tile: { width: 28, height: 28, borderRadius: radius.sm, backgroundColor: color.frame, alignItems: 'center', justifyContent: 'center' },
  tileText: { fontFamily: font.heading, fontSize: type.caption.size, color: color.ink },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  chips: { flexDirection: 'row', gap: space.sm, marginTop: space.xs },
  chip: { overflow: 'hidden', paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  hereChip: { borderWidth: 1, borderColor: color.teal, color: color.tealText, backgroundColor: color.surface },
  todayChip: { backgroundColor: color.teal, color: color.onAccent },
  tick: { width: 6, height: 11, marginTop: 6, marginRight: space.xs, borderRightWidth: 2, borderBottomWidth: 2, borderColor: color.teal, transform: [{ rotate: '45deg' }] },
});
