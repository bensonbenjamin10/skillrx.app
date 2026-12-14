import { color, font, space, type } from '@skillrx/tokens';
import { Button, Skeleton } from '@skillrx/ui';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { NotePreview } from '../NotePreview';
import { useLibraryPart } from './useBook';

const openNote = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * A note found by Find, previewed beside the results on two columns (board LibFindWeb, design pass M3): its part is
 * read (the same read as the part's own page, so going there costs nothing more) and the note's preview stands where
 * the pane is. Find stays as it was; ✕ puts the pane back.
 */
export function FoundNote({ subject, part, slug, onClose }: { subject: string | null; part: number; slug: string; onClose: () => void }) {
  const { load, retry } = useLibraryPart(subject, part);
  const note = load.state === 'ready' ? (load.data?.chapters.flatMap((c) => c.notes).find((n) => n.slug === slug) ?? null) : null;
  if (note) return <NotePreview note={note} onOpen={() => openNote(slug)} onClose={onClose} />;
  if (load.state === 'failed' || (load.state === 'ready' && !note))
    return (
      <View style={styles.quiet}>
        <Text style={styles.muted}>Couldn’t show this note here just now.</Text>
        <Button variant="link" label="Open the note" onPress={() => openNote(slug)} />
        {load.state === 'failed' ? <Button variant="link" label="Try again" onPress={retry} /> : null}
      </View>
    );
  return <Skeleton bones={[{ h: 14, w: '30%' }, { h: 24, w: '70%' }, { h: 14, w: '90%' }, { h: 14, w: '80%' }]} label="Loading the note" gap={space.md} />;
}

const styles = StyleSheet.create({
  quiet: { gap: space.xs, padding: space.lg },
  muted: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
});
