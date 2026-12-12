import { font, radius, space, type } from '@skillrx/tokens';
import { useEffect } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { STATE_PANEL_WIDTH } from './layout';
import { type Announce, announceProps, paletteWith, spokenStatus, type StatePalette } from './states';

const web = Platform.OS === 'web';

export interface StateAction {
  label: string;
  onPress: () => void;
  /** `primary`: the teal button; `secondary`: the outlined one, for a way round rather than the fix ("Open Medicine"); `quiet`: the plain link below ("Use another method"). */
  kind?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
}

export interface StatePanelProps {
  title: string;
  body?: string;
  /** A quiet status chip under the text ("3 answers waiting to sync", "Checking · 0:42"). */
  chip?: string;
  actions?: readonly StateAction[];
  /** `alert` for a failure to act on, `status` for a change the doctor may keep working through. */
  announce?: Announce;
  palette?: Partial<StatePalette>;
  /** False: no card of its own (inside a sheet or a card that already frames it). */
  framed?: boolean;
  /** True inside a card or a reading column that already sets the measure: as wide as that column, not the state column. */
  fill?: boolean;
  /** The title's heading level where the page already has its own title above the card (2 under a page's h1). */
  level?: 1 | 2 | 3;
}

/**
 * The one state card (board "States"): offline, an error with Try again, a payment pending or failed, notifications
 * off. A title, a quieter line, an optional status chip and up to two actions, each at least 44pt; never wider than
 * `STATE_PANEL_WIDTH`, centred where the page is (unless it fills a column that sets its own measure). Announced as it appears, so a screen reader hears the change without
 * hunting for it (`announceProps`).
 */
export function StatePanel({ title, body, chip, actions = [], announce = 'alert', palette, framed = true, fill = false, level }: StatePanelProps) {
  const p = paletteWith(palette);
  // Phone and tablet: a status is spoken politely as it appears or changes (the web uses role="status").
  useEffect(() => {
    if (!web && announce === 'status') AccessibilityInfo.announceForAccessibility(spokenStatus([title, body, chip]));
  }, [announce, title, body, chip]);
  return (
    <View {...announceProps(announce, web)} style={[styles.box, framed && [styles.framed, !fill && styles.capped, { backgroundColor: p.surface, borderColor: p.border }]]}>
      <Text accessibilityRole="header" {...(level ? { 'aria-level': level } : null)} style={[styles.title, { color: p.title }]}>{title}</Text>
      {body ? <Text style={[styles.body, { color: p.body }]}>{body}</Text> : null}
      {chip ? (
        <View style={[styles.chip, { backgroundColor: p.chip }]}>
          <Text style={[styles.chipText, { color: p.quiet }]}>{chip}</Text>
        </View>
      ) : null}
      {actions.map((a) => (
        <Button
          key={a.label}
          label={a.label}
          onPress={a.onPress}
          disabled={a.disabled}
          variant={a.kind === 'quiet' ? 'link' : a.kind === 'secondary' ? 'secondary' : 'primary'}
          style={a.kind === 'quiet' ? styles.quiet : undefined}
          // A way round is drawn quieter than the fix: a neutral outline with ink words (board "States").
          colors={a.kind === 'secondary' ? { accent: p.outline, onAccent: p.onAccent, text: p.title } : { accent: p.accent, onAccent: p.onAccent, text: a.kind === 'quiet' ? p.quiet : p.accent }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md },
  framed: { padding: space.xxl, borderRadius: radius.xl, borderWidth: 1 },
  // Never wider than the state column, centred where the page is (tablet, web): a card of words is not a banner.
  capped: { width: '100%', maxWidth: STATE_PANEL_WIDTH, alignSelf: 'center' },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  chip: { alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.pill },
  chipText: { fontFamily: font.ui, fontSize: type.caption.size },
  quiet: { alignSelf: 'center' },
});
