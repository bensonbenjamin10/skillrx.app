import { color, font, radius, space, type } from '@skillrx/tokens';
import { AppScreen, Button, StatusStrip, useAppLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { AccessibilityInfo, Platform, StyleSheet, Text, View } from 'react-native';
import { TabHead } from '../nav/TabHead';
import { usePageTitle } from '../nav/usePageTitle';
import { useOnline } from '../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../states/copy';
import { useAppChrome } from '../today/useAppChrome';
import { ContinueCard } from './ContinueCard';
import { LibraryStates } from './LibraryStates';
import { NotePreview } from './NotePreview';
import { PartList } from './PartList';
import { useLibrary } from './useLibrary';
import { useMeanwhileSubject } from './useMeanwhileSubject';
import { useTabBack } from './useTabBack';
import { BACK_TO_OWN, findNote, firstPreview, headerLine, meanwhileLine, partOf } from './view';

const open = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * The Library (boards Library*, R1-36): the doctor's textbook as its live notes, grouped by the book's parts, each with
 * where they stand in it, and the note to carry on with on top. On one column (phone, an upright tablet) a tap opens
 * the note; where the window has two columns the list scrolls beside a preview of the chosen note that stays in view
 * (the frame's two panes), and the preview, or a second press of the chosen row, opens it. A subject with no notes yet
 * says so and offers the one that has some; that subject is remembered while the app runs, with a way back. Every
 * state and number is the server's.
 */
export function LibraryScreen() {
  // Null: the doctor's own subject; set when they open another subject's notes meanwhile.
  const [subject, setSubject] = useMeanwhileSubject();
  const { load, retry, refresh, refreshing, stale } = useLibrary(subject?.id ?? null);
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
  usePageTitle('Library');

  const library = load.state === 'ready' ? load.data.library : null;
  // Onboarding is not finished: Today decides where the doctor goes.
  if (load.state === 'ready' && !library) return <Redirect href="/today" />;

  const toOwn = subject ? () => setSubject(null) : undefined;
  const listed = library?.book ? library : null;
  const strip = !listed ? null : !online ? OFFLINE_LIBRARY : stale ? STALE_LIBRARY : null;
  const header = (
    <View style={styles.header}>
      {strip ? <StatusStrip text={strip.line} action={{ label: strip.action, onPress: refresh }} /> : null}
      <TabHead>
        <View style={styles.head}>
          <Text accessibilityRole="header" aria-level={1} style={styles.title}>Library</Text>
          {listed ? <Text style={styles.sub}>{headerLine(listed, layout.layoutClass === 'phone')}</Text> : null}
          {/* The book's line, as a shape while loading, and its room in every other state (a failure, notes on the way), so the first card never moves. */}
          {listed ? null : <View style={load.state === 'loading' ? styles.subBone : styles.subRoom} />}
          {/* In a subject opened meanwhile, in every state: the line stands while its list loads, so the list never drops under it. */}
          {subject && toOwn ? (
            <View style={styles.meanwhile}>
              <Text style={styles.sub}>{meanwhileLine(listed?.subject.name ?? subject.name)}</Text>
              <Button variant="link" label={BACK_TO_OWN} onPress={toOwn} style={styles.back} />
            </View>
          ) : null}
        </View>
      </TabHead>
    </View>
  );
  if (!listed)
    return (
      <>
        <AppScreen nav={nav} header={header}>
          <LibraryStates
            failure={load.state === 'failed' ? load.failure : null}
            onRetry={retry}
            coming={library ?? undefined}
            onElsewhere={library?.elsewhere ? () => setSubject({ id: library.elsewhere!.id, name: library.elsewhere!.name }) : undefined}
          />
        </AppScreen>
        {sheets}
      </>
    );

  const two = layout.columns === 2;
  const carryOn = findNote(listed, listed.continue);
  const shown = two ? (findNote(listed, picked) ?? findNote(listed, firstPreview(listed))) : null;
  // Beside the pane a row chooses what it shows, and says so aloud; the chosen row pressed again opens the note.
  const choose = (slug: string) => {
    if (slug === shown?.slug) return open(slug);
    setPicked(slug);
    const chosen = findNote(listed, slug);
    if (chosen && Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(`Showing ${chosen.title} beside the list`);
  };
  // The sheets sit outside the frame: the frame's panes change with the window, and an open sheet must not start again.
  return (
    <>
      <AppScreen
        nav={nav}
        header={header}
        aside={shown ? <NotePreview note={shown} part={partOf(listed, shown.slug)} onOpen={() => open(shown.slug)} /> : undefined}
        refreshing={refreshing}
        onRefresh={refresh}
      >
        <View style={styles.list}>
          {carryOn ? <ContinueCard note={carryOn} library={listed} onPress={() => open(carryOn.slug)} /> : null}
          <PartList library={listed} selected={two ? (shown?.slug ?? null) : undefined} onNote={two ? choose : open} />
        </View>
      </AppScreen>
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.xl },
  head: { gap: space.xs },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  subBone: { height: 14, width: '60%', marginVertical: (type.label.line - 14) / 2, borderRadius: radius.xs, backgroundColor: color.skeleton },
  subRoom: { height: type.label.line },
  // The line and its link sit on one row where there is room, and stack on a phone.
  meanwhile: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.md },
  // The link's words line up with the text above it (the link pads its sides for its touch target).
  back: { marginLeft: -space.sm },
  list: { gap: space.lg },
});
