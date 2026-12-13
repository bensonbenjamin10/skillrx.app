import { font, radius, touchTarget, type } from '@skillrx/tokens';
import { announceProps, Button, ButtonRow, Sheet } from '@skillrx/ui';
import { useRef } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { LabelChips } from './LabelChips';
import { LineField } from './LineField';
import { SAVE_COPY } from './model';
import { APP_SAVED_PALETTE, type SavedPalette } from './palette';
import type { SaveSheetView } from './useSaveSheet';

const WEB = Platform.OS === 'web';

interface Props {
  /** The sheet as `useSaveSheet` holds it; null: closed. */
  view: SaveSheetView | null;
  onClose: () => void;
  onPick: (key: string) => void;
  onType: (text: string) => void;
  onSave: () => void;
  onRemove: () => void;
  /** Reads the labels again after they could not be read. */
  onRetry: () => void;
  /** At 300 saved: the way to Library › Saved, where one is removed. Without it the sheet offers "Not now" alone. */
  onOpenSaved?: () => void;
  palette?: SavedPalette;
  /** iOS: called once the sheet has gone (open another modal only then). */
  onDismiss?: () => void;
}

/**
 * "Save this section" (boards SavedSavePhone, SavedStates; the header of the Saved states' save sheet): what is being
 * saved (the kind and its note, over the section's name), the doctor's labels, their own line, and Save. A section
 * saved already opens as "Your saved section", with Remove and Save changes. A bottom sheet on a phone, the centred
 * card on a tablet and the web (the house `Sheet`). What was chosen stays through a failure; at 300 saved, and when
 * the note changed under the doctor, the sheet says so and cannot save.
 */
export function SaveSheet({ view, onClose, onPick, onType, onSave, onRemove, onRetry, onOpenSaved, palette: p = APP_SAVED_PALETTE, onDismiss }: Props) {
  // The sheet keeps its content while it slides away.
  const last = useRef(view);
  if (view) last.current = view;
  const v = view ?? last.current;
  const title = v?.item ? SAVE_COPY.title.saved : SAVE_COPY.title.new;
  return (
    <Sheet open={!!view} onClose={onClose} onDismiss={onDismiss} closeLabel="Close without saving" accessibilityLabel={title} colors={{ surface: p.surface, scrim: p.scrim, handle: p.handle, close: p.secondary }}>
      {v ? <Body v={v} title={title} p={p} onClose={onClose} onPick={onPick} onType={onType} onSave={onSave} onRemove={onRemove} onRetry={onRetry} onOpenSaved={onOpenSaved} /> : null}
    </Sheet>
  );
}

function Body({ v, title, p, onClose, onPick, onType, onSave, onRemove, onRetry, onOpenSaved }: Omit<Props, 'view' | 'palette' | 'onDismiss'> & { v: SaveSheetView; title: string; p: SavedPalette }) {
  const busy = v.busy !== null;
  const gone = v.fault === 'gone';
  const full = v.fault === 'limit';
  // "Try again" is the save's: after a Remove that failed, the pair is Remove (to try again) and Save changes.
  const again = v.failed === 'save' && !!v.fault && v.fault !== 'labelGone';
  const unread = v.load === 'failed';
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
      <Button label={again ? 'Try again' : 'Save changes'} compact busy={v.busy === 'save'} disabled={busy || v.load !== 'ready'} onPress={onSave} colors={p.buttons} />
    </ButtonRow>
  ) : (
    <Button label={again ? 'Try again' : 'Save'} busy={v.busy === 'save'} disabled={busy || v.load !== 'ready'} onPress={onSave} colors={p.buttons} />
  );
  return (
    <View style={styles.body}>
      <Text accessibilityRole="header" style={[styles.title, { color: p.ink }]}>{title}</Text>
      <View style={styles.about}>
        <Text style={[styles.kicker, { color: p.muted }]}>Section · {v.target.topic.title}</Text>
        <Text style={[styles.name, { color: p.secondary }]}>{v.target.section.title}</Text>
      </View>
      {gone ? null : (
        <>
          {v.load === 'ready' && v.choices.length === 0 ? null : (
            <View style={styles.group}>
              <Text style={[styles.label, { color: p.secondary }]}>Label</Text>
              {v.load === 'ready' ? (
                <LabelChips choices={v.choices} chosen={v.label} onPick={onPick} disabled={busy || full} colors={p.buttons} ring={p.surface} />
              ) : unread ? (
                strip(SAVE_COPY.labels)
              ) : v.load === 'loading' ? (
                <View accessibilityLabel="Loading your labels" style={styles.loading}>
                  <View style={[styles.bone, styles.boneWide, { backgroundColor: p.control }]} />
                  <View style={[styles.bone, { backgroundColor: p.control }]} />
                </View>
              ) : null}
              {v.fault === 'labelGone' && v.load === 'ready' ? <Text {...announceProps('status', WEB)} style={[styles.hint, { color: p.muted }]}>{SAVE_COPY.labelGone}</Text> : null}
            </View>
          )}
          <LineField value={v.line} onChange={onType} onSubmit={onSave} disabled={busy || full} palette={p} />
        </>
      )}
      {gone ? strip(SAVE_COPY.gone) : unread || v.fault === 'labelGone' ? null : full ? <Text {...announceProps('status', WEB)} style={[styles.hint, { color: p.muted }]}>{SAVE_COPY.limit(v.limit)}</Text> : v.fault ? strip(v.failed === 'remove' ? SAVE_COPY.notRemoved : v.fault === 'fault' ? SAVE_COPY.fault : SAVE_COPY.labelsChanged) : null}
      {foot}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: 16 },
  // Clear of the sheet's ✕.
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, paddingRight: 40 },
  about: { gap: 4, marginTop: -8 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  name: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  group: { gap: 8 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  loading: { flexDirection: 'row', gap: 8 },
  bone: { width: 104, height: touchTarget, borderRadius: radius.pill, opacity: 0.5 },
  boneWide: { width: 132 },
  strip: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1, borderRadius: radius.md - 2 },
  stripText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
  hint: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
