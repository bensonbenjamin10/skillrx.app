import type { SavedItem, SavedLabel } from '@skillrx/contracts';
import { color, font, radius, readerTheme, space, type } from '@skillrx/tokens';
import { AppScreen, BackButton, Sheet, Toast, useAppLayout } from '@skillrx/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { FindField } from '../library/book/FindField';
import { CREAM } from '../library/saved/savedNav';
import { useSavedRemove } from '../library/saved/useSavedRemove';
import { usePageTitle } from '../nav/usePageTitle';
import { useOnline } from '../network/useOnline';
import { SAVE_COPY, savedSection, type SaveTarget } from '../saved/model';
import { SaveSheet } from '../saved/SaveSheet';
import { useSavedList } from '../saved/useSavedList';
import { useSaveSheet } from '../saved/useSaveSheet';
import { rxWords, scopeFrom, type SearchPick, type SearchRow } from './model';
import { RecentList } from './RecentList';
import { ScopeChips } from './ScopeChips';
import { SearchBody } from './SearchBody';
import { SearchOpen } from './SearchOpen';
import { takeHanded } from './handoff';
import { useAskOnArrival } from './useAskOnArrival';
import { canFollowUp, SearchAskRx, SearchAskRxSheet, SearchRxCard, useSearchRx } from '../reader/rx/search';
import { FOLLOW_UP_KEY, FollowUpRow } from './FollowUpRow';
import { useRecent } from './useRecent';
import { useResultKeys } from './useResultKeys';
import { useSearch } from './useSearch';
import { useSearchTab } from './useSearchTab';

const ios = Platform.OS === 'ios';
const web = Platform.OS === 'web';

/** The reader at the block a result points to (a question opens at the question). */
const openAt = (row: SearchRow) => router.push({ pathname: '/topic/[slug]', params: row.block ? { slug: row.slug, at: row.block } : { slug: row.slug } });

/**
 * Search (boards SearchStartPhone, SearchResultsPhone/Portrait/Tablet/Web, SearchAskStates): her words in every note
 * she can read, in All, Notes, Questions or Saved. The words and the chip are the page's URL (/search?scope=notes; the words are kept out of it).
 * On a phone it is a tab (ADR-0036, `useSearchTab`): no back arrow, and the field waits for a tap.
 * A note result opens the section beside the results on two columns, over them on an upright tablet, and the note
 * itself on a phone. Rx sums up a search only when she taps (D-76): the card above the results, "Ask Rx a follow-up"
 * as the last row, the layer in a sheet or in the second pane (the main build's reader/rx/search).
 */
export function SearchScreen() {
  const params = useLocalSearchParams<{ scope?: string }>();
  const scope = scopeFrom(params.scope);
  const [handed] = useState(takeHanded);
  const [query, setQuery] = useState(handed.words);
  const [focused, setFocused] = useState(false);
  const [opened, setOpened] = useState<SearchRow | null>(null);
  const [pick, setPick] = useState<string | null>(null);
  // The keys stand on "Ask Rx a follow-up" (↑ ↓ past the last result).
  const [onFollow, setOnFollow] = useState(false);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const layout = useAppLayout();
  const two = layout.columns === 2;
  const phone = layout.layoutClass === 'phone';
  const online = useOnline();
  const recent = useRecent();
  const { search, words, more, retry } = useSearch(query, scope);
  // Rx reads the words of the results on screen: the last search that answered (a new one starts a new thread).
  const [answered, setAnswered] = useState('');
  const now = rxWords(search, answered);
  if (now !== answered) setAnswered(now);
  const rx = useSearchRx(now);
  const onArrival = useAskOnArrival(rx, handed, query, search);
  const asking = rx.layer === 'open';
  const followUp = useRef<ComponentRef<typeof Pressable>>(null);
  const toSource: Parameters<typeof SearchRxCard>[0]['onSource'] = (src) => router.push({ pathname: '/topic/[slug]', params: { slug: src.topic.slug, at: src.block } });
  // The layer closed beside the results: the keyboard goes back to the row that opened it (rule 21).
  // Only a close made with the keys hands the keyboard back to the row (its ring would mark a tap, design S1).
  const byKeys = useRef(false);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const keys = () => (byKeys.current = true);
    const touch = () => (byKeys.current = false);
    document.addEventListener('keydown', keys, true);
    document.addEventListener('pointerdown', touch, true);
    return () => {
      document.removeEventListener('keydown', keys, true);
      document.removeEventListener('pointerdown', touch, true);
    };
  }, []);
  const toFollowUp = () => {
    const row = followUp.current as unknown as HTMLElement | null;
    if (byKeys.current) return void setTimeout(() => row?.focus?.(), 0);
    if (Platform.OS !== 'web' || !row) return;
    // A tap closed it: the sheet hands focus back to the row as it goes, with no ring wanted; it is let go of.
    const drop = (e: FocusEvent) => e.target === row && row.blur();
    document.addEventListener('focusin', drop);
    setTimeout(() => document.removeEventListener('focusin', drop), 1000);
    if (document.activeElement === row) row.blur();
  };
  const closeRx = () => {
    rx.close();
    toFollowUp();
  };
  // The words stay out of the URL and the title (the contract's rule: they never sit in logs or history).
  usePageTitle('Search');
  const saved = useSavedList();
  const { tab, nav, sheets, banner, leave } = useSearchTab(
    useCallback(() => {
      // A new goal: the old one's results and Rx's answer go with the words.
      setQuery('');
      saved.read().catch(() => undefined);
    }, [saved]),
    retry,
  );
  // Opened with no words as a page of its own: the field is ready for them. As a phone's tab it waits for her tap.
  useEffect(() => {
    if (!query && !tab) field.current?.focus();
    // Only on opening.
  }, []);
  // A new search chooses afresh.
  useEffect(() => setPick(null), [words, scope]);

  const removal = useSavedRemove(saved, useCallback(() => undefined, []));
  const { setToast, offer } = removal;
  const sheet = useSaveSheet({
    saved,
    onSaved: useCallback((_i: SavedItem, label: SavedLabel | null, was: 'new' | 'changed') => setToast({ text: was === 'changed' ? SAVE_COPY.changed : label ? `${SAVE_COPY.savedTo} ${label.name}.` : SAVE_COPY.saved }), [setToast]),
    onRemoved: useCallback((item: SavedItem, limit: number) => offer(item, limit), [offer]),
  });

  const rows = search.state === 'ready' ? search.page.rows : [];
  // Two columns: the pane shows the chosen note result, or the first (board SearchResultsTablet); a question chosen
  // with the keys opens nothing beside the list (design M3's line).
  const picked = rows.find((r) => r.key === pick) ?? null;
  const chosen = two ? (picked ? (picked.kind === 'note' ? picked : null) : (rows.find((r) => r.kind === 'note') ?? null)) : opened;
  const lit = two ? (picked?.key ?? chosen?.key ?? null) : (picked?.key ?? null);
  const open = (row: SearchRow) => {
    setOnFollow(false);
    recent.add(words);
    if (row.kind === 'question' || phone) return openAt(row);
    if (two) {
      // A result tapped beside Rx's pane puts the preview back; the thread is kept.
      rx.close();
      setPick(row.key);
    } else setOpened(row);
  };
  // ↑ ↓ reach "Ask Rx a follow-up" too, as Search's last row (design P1; review L1 on PR 157): Enter opens the layer.
  // Only under results that are shown: while a new search looks, the row is not drawn and the keys do not reach it.
  const follows = canFollowUp(rx.thread) && words.length >= 2 && search.state === 'ready' && rows.length > 0;
  const onRow = onFollow && follows;
  useEffect(() => setOnFollow(false), [words, scope, rx.thread.query]);
  useResultKeys(
    follows ? [...rows.map((r) => r.key), FOLLOW_UP_KEY] : rows.map((r) => r.key),
    onRow ? FOLLOW_UP_KEY : lit,
    onRow ? null : (picked?.key ?? null),
    {
      onMove: (k) => {
        setOnFollow(k === FOLLOW_UP_KEY);
        if (k === FOLLOW_UP_KEY) return;
        if (asking) rx.close();
        setPick(k);
      },
      onEnter: (k) => {
        if (k === FOLLOW_UP_KEY) return rx.open();
        const row = rows.find((r) => r.key === k);
        if (row && two && row.kind === 'note') openAt(row);
        else if (row) open(row);
      },
      // Esc leaves a page opened over another; a tab has nothing under it to go to.
      onBack: () => (asking ? closeRx() : tab ? undefined : leave()),
    },
    !!opened || sheet.view !== null || (!two && asking),
  );
  const save = (target: SaveTarget) => {
    // One modal at a time: the opened result's sheet goes before the save sheet comes.
    setOpened(null);
    setTimeout(() => sheet.start(target), !two && ios ? 400 : 0);
  };
  const opener = (row: SearchRow) => (
    <SearchOpen
      row={row}
      words={words}
      onSave={save}
      isSaved={(t) => !!saved.list && !!savedSection(saved.list, t)}
      onOpen={() => {
        setOpened(null);
        setTimeout(() => openAt(row), !two && ios ? 400 : 0);
      }}
    />
  );
  const setScope = (s: SearchPick) => router.setParams({ scope: s === 'all' ? undefined : s });
  const start = words.length < 2 || search.state === 'offline';
  return (
    <>
      <AppScreen
        nav={nav}
        asideFills={asking && two}
        header={
          <View style={styles.head}>
            <View style={styles.fieldRow}>
              {tab ? null : <BackButton onPress={leave} />}
              <View style={styles.field}>
                <FindField
                  ref={field}
                  value={query}
                  onChange={setQuery}
                  active={focused}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onCancel={() => (asking && two ? closeRx() : tab ? field.current?.blur() : leave())}
                  onSubmit={() => words.length >= 2 && recent.add(words)}
                  placeholder="Search your notes"
                  label="Search your notes"
                  hint="Searches every note you can read as you type"
                  noCancel
                  maxLength={300}
                />
              </View>
            </View>
            <ScopeChips scope={scope} onPick={setScope} hints={web && two && !start ? (asking ? 'rx' : 'results') : null} />
          </View>
        }
        aside={
          two ? (
            asking ? (
              // Rx beside the results, the pane's full height, its field at the foot (design P3).
              <View style={styles.rxPane}>
                <SearchAskRx frame="pane" rx={rx} online={online} onSource={toSource} onClosed={toFollowUp} />
              </View>
            ) : !start && chosen ? (
              <View style={styles.pane}>{opener(chosen)}</View>
            ) : !start && rows.length ? (
              // Only questions listed: nothing opens beside them (design M3).
              <Text style={styles.quiet}>Questions open in their note.</Text>
            ) : (
              <View />
            )
          ) : undefined
        }
        overlay={
          <>
            <Toast text={removal.toast?.text ?? null} action={removal.toast?.action} onDone={() => setToast(null)} />
            {banner}
          </>
        }
      >
        {start ? (
          <View style={styles.start}>
            {!online ? <Text style={styles.strip}>Search needs the network. Your recent searches are below.</Text> : null}
            <RecentList
              words={recent.words}
              onPick={(w) => {
                setQuery(w);
                recent.add(w);
                field.current?.blur();
              }}
              onClear={recent.clear}
            />
          </View>
        ) : (
          <SearchBody
            search={search}
            words={words}
            scope={scope}
            chosen={onRow || (asking && two) ? null : lit}
            onRow={open}
            onMore={more}
            onRetry={retry}
            onClear={() => {
              setQuery('');
              field.current?.focus();
            }}
            onScope={setScope}
            card={<SearchRxCard rx={rx} online={online} onSource={toSource} announce={onArrival.asked !== null && onArrival.asked === rx.thread.query} onAnnounced={onArrival.spend} />}
            last={follows ? <FollowUpRow ref={followUp} lit={asking && two} open={asking} onPress={rx.open} onFocus={() => setOnFollow(true)} onBlur={() => setOnFollow(false)} /> : null}
          />
        )}
      </AppScreen>
      {two || phone ? null : (
        <Sheet open={!!opened} onClose={() => setOpened(null)} colors={CREAM} accessibilityLabel={opened?.title ?? undefined} closeLabel="Close the result">
          {opened ? opener(opened) : null}
        </Sheet>
      )}
      {two ? null : (
        <SearchAskRxSheet rx={rx} onClosed={toFollowUp}>
          <SearchAskRx frame="sheet" rx={rx} online={online} onSource={toSource} onClosed={toFollowUp} />
        </SearchAskRxSheet>
      )}
      <SaveSheet view={sheet.view} onClose={sheet.close} onPick={sheet.pick} onType={sheet.type} onName={sheet.name} onTypeName={sheet.typeName} onSave={() => void sheet.save()} onRemove={sheet.remove} onRetry={sheet.retry} />
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  head: { gap: space.lg },
  fieldRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  field: { flex: 1, minWidth: 0 },
  start: { gap: space.lg },
  strip: { padding: space.md, borderRadius: radius.md, backgroundColor: color.amberTint, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.amberText },
  quiet: { paddingTop: space.xxl, textAlign: 'center', fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  rxPane: { flex: 1, minHeight: 0 },
  pane: { flexShrink: 1, minHeight: 0, backgroundColor: readerTheme.paper.page, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.xxl },
});
