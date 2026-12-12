import { color, font, radius, space, type } from '@skillrx/tokens';
import { AppScreen, StatusStrip, useAppLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useOnline } from '../network/useOnline';
import { OFFLINE_LIBRARY } from '../states/copy';
import { useAppChrome } from '../today/useAppChrome';
import { ContinueCard } from './ContinueCard';
import { LibraryStates } from './LibraryStates';
import { NotePreview } from './NotePreview';
import { PartList } from './PartList';
import { useLibrary } from './useLibrary';
import { useTabBack } from './useTabBack';
import { findNote, firstPreview, headerLine, partOf } from './view';

const open = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * The Library (boards Library*, R1-36): the doctor's textbook as its live notes, grouped by the book's parts, each with
 * where they stand in it, and the note to carry on with on top. On one column (phone, an upright tablet) a tap opens
 * the note; where the window has two columns the list sits beside a preview of the chosen note, which opens it. A
 * subject with no notes yet says so and offers the one that has some. Every state and number is the server's.
 */
export function LibraryScreen() {
  // Null: the doctor's own subject; set when they open another subject's notes meanwhile.
  const [subject, setSubject] = useState<string | null>(null);
  const { load, retry, refresh, refreshing } = useLibrary(subject);
  const online = useOnline();
  const layout = useAppLayout();
  const [picked, setPicked] = useState<string | null>(null);
  const name = load.state === 'ready' ? load.data.name : null;
  // A saved goal switch may change the subject: back to the doctor's own Library, loaded again.
  const { nav, sheets } = useAppChrome('library', name, () => {
    setSubject(null);
    retry();
  });
  useTabBack();

  const library = load.state === 'ready' ? load.data.library : null;
  // Onboarding is not finished: Today decides where the doctor goes.
  if (load.state === 'ready' && !library) return <Redirect href="/today" />;

  const title = <Text accessibilityRole="header" aria-level={1} style={styles.title}>Library</Text>;
  if (!library || !library.book)
    return (
      <AppScreen nav={nav}>
        <View style={styles.stack}>
          <View style={styles.head}>
            {title}
            {/* The book's line, as a shape while loading, so the cards below sit where they will. */}
            {load.state === 'loading' ? <View style={styles.subBone} /> : null}
          </View>
          <LibraryStates
            failure={load.state === 'failed' ? load.failure : null}
            onRetry={retry}
            coming={library ?? undefined}
            onElsewhere={library?.elsewhere ? () => setSubject(library.elsewhere!.id) : undefined}
          />
        </View>
        {sheets}
      </AppScreen>
    );

  const two = layout.columns === 2;
  const carryOn = findNote(library, library.continue);
  const shown = two ? (findNote(library, picked) ?? findNote(library, firstPreview(library))) : null;
  const list = (
    <>
      {carryOn ? <ContinueCard note={carryOn} library={library} onPress={() => open(carryOn.slug)} /> : null}
      <PartList library={library} selected={two ? (shown?.slug ?? null) : undefined} onNote={two ? setPicked : open} />
    </>
  );
  return (
    <AppScreen nav={nav} refreshing={refreshing} onRefresh={refresh}>
      <View style={styles.stack}>
        {online ? null : <StatusStrip text={OFFLINE_LIBRARY.line} action={{ label: OFFLINE_LIBRARY.action, onPress: refresh }} />}
        <View style={styles.head}>
          {title}
          <Text style={styles.sub}>{headerLine(library)}</Text>
        </View>
        {two ? (
          <View style={styles.row}>
            <View style={styles.column}>{list}</View>
            <View style={[styles.column, styles.pane]}>{shown ? <NotePreview note={shown} part={partOf(library, shown.slug)} onOpen={() => open(shown.slug)} /> : null}</View>
          </View>
        ) : (
          <View style={styles.column}>{list}</View>
        )}
      </View>
      {sheets}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: space.xl },
  head: { gap: space.xs },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  subBone: { height: 14, width: '60%', marginVertical: (type.label.line - 14) / 2, borderRadius: radius.xs, backgroundColor: color.skeleton },
  row: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  column: { flex: 1, gap: space.lg },
  // On the web the pane stays in view while a long list scrolls beside it.
  pane: Platform.OS === 'web' ? ({ position: 'sticky', top: space.xxl } as object) : {},
});
