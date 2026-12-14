import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { announceProps, Button, ButtonRow, Sheet } from '@skillrx/ui';
import { useRef, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type TextInput } from 'react-native';
import { LabelChips } from './LabelChips';
import { LineField } from './LineField';
import { SAVE_COPY } from './model';
import { NameField } from './NameField';
import { APP_SAVED_PALETTE, type SavedPalette } from './palette';
import type { SaveSheetView } from './useSaveSheet';

const WEB = Platform.OS === 'web';

interface Props {
  /** The sheet as `useSaveSheet` holds it; null: closed. */
  view: SaveSheetView | null;
  onClose: () => void;
  onPick: (key: string) => void;
  onType: (text: string) => void;
  /** "+ New label" (true) and "Back to labels" (false). */
  onName: (on: boolean) => void;
  onTypeName: (text: string) => void;
  onSave: () => void;
  onRemove: () => void;
  /** Reads the labels again after they could not be read. */
  onRetry: () => void;
  /** At 300 saved: the way to Library › Saved, where one is removed. Without it the sheet offers "Not now" alone. */
  onOpenSaved?: () => void;
  palette?: SavedPalette;
  /** iOS and the web: called once the sheet has gone (open another modal, or place the keyboard, only then). */
  onDismiss?: () => void;
}

/**
 * "Save this section" (boards SavedSavePhone, SavedStates; the header of the Saved states' save sheet): what is being
 * saved (the kind and its note, over the section's name), the doctor's labels, their own line, and Save. Suggestions
 * stand among the labels until the doctor names one of their own; "+ New label" puts the name field in the chips'
 * place, with "Back to labels" (boards SaveLabelNew*, SaveLabelStates). What is between the title and Save scrolls
 * when the keyboard leaves too little room. A section saved already opens as "Your saved section", with Remove and
 * Save changes. A bottom sheet on a phone, the centred
 * card on a tablet and the web (the house `Sheet`). What was chosen stays through a failure; at 300 saved, and when
 * the note changed under the doctor, the sheet says so and cannot save.
 */
export function SaveSheet({ view, onClose, onPick, onType, onName, onTypeName, onSave, onRemove, onRetry, onOpenSaved, palette: p = APP_SAVED_PALETTE, onDismiss }: Props) {
  // The sheet keeps its content while it slides away.
  const last = useRef(view);
  if (view) last.current = view;
  const v = view ?? last.current;
  const title = v?.item ? SAVE_COPY.title.saved : SAVE_COPY.title.new;
  return (
    <Sheet open={!!view} onClose={onClose} onDismiss={onDismiss} closeLabel="Close without saving" accessibilityLabel={title} colors={{ surface: p.surface, scrim: p.scrim, handle: p.handle, close: p.secondary }}>
      {v ? <Body v={v} title={title} p={p} onClose={onClose} onPick={onPick} onType={onType} onName={onName} onTypeName={onTypeName} onSave={onSave} onRemove={onRemove} onRetry={onRetry} onOpenSaved={onOpenSaved} /> : null}
    </Sheet>
  );
}

function Body({ v, title, p, onClose, onPick, onType, onName, onTypeName, onSave, onRemove, onRetry, onOpenSaved }: Omit<Props, 'view' | 'palette' | 'onDismiss'> & { v: SaveSheetView; title: string; p: SavedPalette }) {
  const busy = v.busy !== null;
  const gone = v.fault === 'gone';
  const full = v.fault === 'limit';
  // Four labels: no fifth is named, and the sheet says so (also after a save that was refused for it).
  const labelsFull = v.load === 'ready' && !v.canName;
  // "Try again" is the save's: after a Remove that failed, the pair is Remove (to try again) and Save changes.
  const again = v.failed === 'save' && !!v.fault && v.fault !== 'labelGone' && !(v.fault === 'labels' && labelsFull);
  const unread = v.load === 'failed';
  const lineRef = useRef<ComponentRef<typeof TextInput>>(null);
  const newRef = useRef<ComponentRef<typeof View>>(null);
  // "Back to labels" takes the field away from under the keyboard (the web): it goes to "+ New label", where naming began.
  const back = () => {
    onName(false);
    if (WEB) setTimeout(() => (newRef.current as unknown as { querySelector?: (s: string) => { focus(): void } | null } | null)?.querySelector?.('[role="button"]')?.focus(), 0);
  };
  const saving = v.busy === 'save';
  const hint = (text: string) => <Text {...announceProps('status', WEB)} style={[styles.hint, { color: p.muted }]}>{text}</Text>;
  const strip = (text: string) => (
    <View {...announceProps('alert', WEB)} style={[styles.strip, { backgroundColor: p.amberTint, borderColor: p.amberLine }]}>
      <Text style={[styles.stripText, { color: p.amberText }]}>{text}</Text>
    </View>
  );
  const foot = gone ? (
    <Button label="Close" variant="secondary" onPress={onClose} colors={p.quietButtons} />
  ) : v.load === 'failed' ? (
    <Button label="Try again" onPress={onRetry} colors={p.buttons} />
  ) : full ? (
    onOpenSaved ? (
      <ButtonRow>
        <Button label="Not now" variant="secondary" compact onPress={onClose} colors={p.quietButtons} />
        <Button label="Open Saved" compact onPress={onOpenSaved} colors={p.buttons} />
      </ButtonRow>
    ) : (
      <Button label="Not now" variant="secondary" onPress={onClose} colors={p.quietButtons} />
    )
  ) : v.item ? (
    <ButtonRow>
      <Button label="Remove" variant="secondary" compact busy={v.busy === 'remove'} disabled={busy} onPress={onRemove} colors={p.quietButtons} />
      <Button label={saving ? 'Saving…' : again ? 'Try again' : 'Save changes'} compact busy={saving} disabled={busy || v.load !== 'ready'} onPress={onSave} colors={p.buttons} />
    </ButtonRow>
  ) : (
    <Button label={saving ? 'Saving…' : again ? 'Try again' : 'Save'} busy={saving} disabled={busy || v.load !== 'ready'} onPress={onSave} colors={p.buttons} />
  );
  return (
    <View style={styles.body}>
      <Text accessibilityRole="header" style={[styles.title, { color: p.ink }]}>{title}</Text>
      {/* What is between the title and Save scrolls when the keyboard leaves less room than the sheet needs (rule 9). */}
      <ScrollView style={styles.middle} contentContainerStyle={styles.middleIn} keyboardShouldPersistTaps="handled" bounces={false}>
        <View style={styles.about}>
          <Text style={[styles.kicker, { color: p.muted }]}>Section · {v.target.topic.title}</Text>
          <Text style={[styles.name, { color: p.secondary }]}>{v.target.section.title}</Text>
        </View>
        {gone ? null : (
          <>
            <View style={styles.group}>
              <View style={styles.heading}>
                <Text style={[styles.label, { color: p.secondary }]}>Label</Text>
                {v.naming ? (
                  <Pressable accessibilityRole="button" disabled={busy} onPress={back} style={({ pressed }) => [styles.back, pressed && styles.pressed]}>
                    <Text style={[styles.backText, { color: p.teal }]}>Back to labels</Text>
                  </Pressable>
                ) : null}
              </View>
              {v.load === 'ready' && v.naming ? (
                <NameField naming={v.naming} onChange={onTypeName} onNext={() => lineRef.current?.focus()} disabled={busy || full} palette={p} />
              ) : v.load === 'ready' ? (
                <LabelChips choices={v.choices} chosen={v.label} onPick={onPick} onNew={v.canName ? () => onName(true) : undefined} newRef={newRef} disabled={busy || full} colors={p.buttons} ring={p.surface} teal={p.teal} />
              ) : unread ? (
                strip(SAVE_COPY.labels)
              ) : (
                <View accessibilityLabel="Loading your labels" style={styles.loading}>
                  <View style={[styles.bone, styles.boneWide, { backgroundColor: p.control }]} />
                  <View style={[styles.bone, { backgroundColor: p.control }]} />
                </View>
              )}
              {v.load !== 'ready' || v.naming || full ? null : v.fault === 'labelGone' ? hint(SAVE_COPY.labelGone) : labelsFull ? hint(SAVE_COPY.labelsFull(v.labelsMax)) : v.suggest ? hint(v.suggest) : null}
            </View>
            <LineField value={v.line} onChange={onType} onSubmit={onSave} inputRef={lineRef} disabled={busy || full} palette={p} />
          </>
        )}
      </ScrollView>
      {gone ? strip(SAVE_COPY.gone) : unread || v.fault === 'labelGone' ? null : full ? hint(SAVE_COPY.limit(v.limit)) : !v.fault || (v.fault === 'labels' && labelsFull) ? null : strip(v.failed === 'remove' ? SAVE_COPY.notRemoved : v.fault === 'fault' ? SAVE_COPY.fault : SAVE_COPY.labelsChanged)}
      {foot}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16, flexShrink: 1 },
  // Clear of the sheet's ✕.
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, paddingRight: 40 },
  // Tucked 8 px under the title; 4 px of room at the sides, so a chip's focus ring is not cut by the scroller's edge.
  middle: { flexShrink: 1, flexGrow: 0, marginTop: -8, marginHorizontal: -4 },
  middleIn: { gap: 16, paddingHorizontal: 4, paddingBottom: 2 },
  about: { gap: 4 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  name: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  group: { gap: 8 },
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  // "Back to labels": a 44 px target that does not make the heading's row taller.
  back: { minHeight: touchTarget, justifyContent: 'center', paddingLeft: 12, marginVertical: -13 },
  backText: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  pressed: { opacity: 0.7 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  loading: { flexDirection: 'row', gap: 8 },
  bone: { width: 104, height: touchTarget, borderRadius: radius.pill, opacity: 0.5 },
  boneWide: { width: 132 },
  strip: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderRadius: radius.md - 2 },
  stripText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
