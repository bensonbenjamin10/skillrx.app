import type { SavedItem } from "@skillrx/contracts";
import { color, readerTheme, space } from "@skillrx/tokens";
import { AppScreen, Sheet, Toast, useAppLayout } from "@skillrx/ui";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";
import { usePageTitle } from "../../nav/usePageTitle";
import { useOnline } from "../../network/useOnline";
import { SaveSheet } from "../../saved/SaveSheet";
import { SAVE_COPY } from "../../saved/model";
import { useSaveSheet } from "../../saved/useSaveSheet";
import { OFFLINE_LIBRARY, STALE_LIBRARY } from "../../states/copy";
import { useAppChrome } from "../../today/useAppChrome";
import { FindField } from "../book/FindField";
import { useBackCloses } from "../book/useBackCloses";
import { useLibraryHome } from "../book/useBook";
import { useSlashFind } from "../book/useSlashFind";
import { LibraryHead } from "../LibraryHead";
import { LibrarySwitch } from "../LibrarySwitch";
import { useMeanwhileSubject } from "../useMeanwhileSubject";
import { useTabBack } from "../useTabBack";
import { filterFrom, labelOf, shownItems, type SavedKindPick } from "./model";
import { SavedList } from "./SavedList";
import { SavedOpen } from "./SavedOpen";
import { useSavedLibrary } from "./useSavedLibrary";
import { useSavedRemove } from "./useSavedRemove";
import { CREAM, openNote } from "./savedNav";

/**
 * Library › Saved (boards LibSavedPhone, LibSavedTablet, SavedLibrary*, SavedStates, SavedMoreStates*): Notes · Saved
 * at the head, "Find in Saved", the doctor's labels and Show, the saved sections and questions newest first. A row
 * opens a sheet over the list on a phone, the centred card on an upright tablet, the pane on two columns (rule 6).
 * The label and Show are the page's URL (/library?view=saved&label=…&kind=wrong); words come in as `q` from a link.
 */
export function SavedScreen() {
  const params = useLocalSearchParams<{
    label?: string;
    kind?: string;
    q?: string;
    item?: string;
  }>();
  const filter = filterFrom(params);
  const [subject] = useMeanwhileSubject();
  const home = useLibraryHome(subject?.id ?? null);
  const book = home.load.state === "ready" ? home.load.data.home : null;
  const { store, list, failure, stale, refreshing, retry, refresh } =
    useSavedLibrary();
  const online = useOnline();
  const layout = useAppLayout();
  const two = layout.columns === 2;
  const [query, setQuery] = useState(filter.query);
  const [finding, setFinding] = useState(false);
  const [opened, setOpened] = useState<string | null>(null);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const { nav, sheets } = useAppChrome("library", null, () =>
    router.replace("/library"),
  );
  usePageTitle("Saved");
  useTabBack();
  const cancel = useCallback(() => {
    setQuery("");
    setFinding(false);
    router.setParams({ q: undefined });
    field.current?.blur();
  }, []);
  useBackCloses(finding || query.length > 0, cancel);
  useSlashFind(() => field.current?.focus());

  const removal = useSavedRemove(
    store,
    useCallback(() => {
      setOpened(null);
      router.setParams({ item: undefined });
    }, []),
    useCallback((back: SavedItem) => {
      if (two) router.setParams({ item: back.id });
    }, [two]),
  );
  const { setToast, offer } = removal;
  const sheet = useSaveSheet({
    saved: store,
    onSaved: useCallback(
      () => setToast({ text: SAVE_COPY.changed }),
      [setToast],
    ),
    onRemoved: useCallback(
      (item: SavedItem, limit: number) => {
        setOpened(null);
        offer(item, limit);
      },
      [offer],
    ),
  });

  // A label deleted (in Your labels, or on another device) while the page was filtered by it: All again (review M5).
  const lost = !!list && filter.label !== null && !list.labels.some((l) => l.id === filter.label);
  useEffect(() => {
    if (lost) router.setParams({ label: undefined });
  }, [lost]);
  const live = { ...filter, query };
  const items = list ? shownItems(list.items, live) : [];
  // Two columns: the pane shows the item in the URL, or the first row (board LibSavedTablet).
  const chosenId = two
    ? typeof params.item === "string" && items.some((i) => i.id === params.item)
      ? params.item
      : (items[0]?.id ?? null)
    : opened;
  const chosen = list?.items.find((i) => i.id === chosenId) ?? null;
  const label = list && chosen ? labelOf(list.labels, chosen.labelId) : null;
  const open = (i: SavedItem) => {
    removal.clearFault();
    if (two) router.setParams({ item: i.id });
    else setOpened(i.id);
  };
  const change =
    chosen?.kind === "section"
      ? () => {
          const target = {
            topic: chosen.topic,
            block: chosen.fromBlock ?? chosen.anchor,
            section: { id: chosen.anchor, title: chosen.title },
          };
          // One modal at a time: the opened item's sheet goes before the save sheet comes.
          setOpened(null);
          setTimeout(
            () => sheet.start(target),
            !two && Platform.OS === "ios" ? 400 : 0,
          );
        }
      : undefined;
  const opener = (i: SavedItem) => (
    <SavedOpen
      item={i}
      label={label}
      onOpen={() => {
        // The sheet (a modal) goes before the reader comes (review H3).
        setOpened(null);
        setTimeout(() => openNote(i), !two && Platform.OS === "ios" ? 400 : 0);
      }}
      onRemove={() => removal.remove(i)}
      onChange={change}
      removing={removal.removing === i.id}
      fault={removal.fault}
    />
  );
  const strip = !list
    ? null
    : !online
      ? OFFLINE_LIBRARY
      : stale
        ? STALE_LIBRARY
        : null;
  const setLabel = (id: string | null) =>
    router.setParams({ label: id ?? undefined });
  const setKind = (k: SavedKindPick | null) =>
    router.setParams({ kind: k ?? undefined });
  const today = book?.today ?? null;
  return (
    <>
      <AppScreen
        nav={nav}
        header={
          <LibraryHead
            strip={strip}
            onRefresh={refresh}
            line={
              two && book?.book
                ? `${book.book.shortLabel} · ${book.own ? `your ${book.subject.name} textbook` : book.subject.name}`
                : null
            }
            meanwhile={null}
            switcher={
              <LibrarySwitch
                saved
                onPick={() =>
                  router.setParams({
                    view: undefined,
                    label: undefined,
                    kind: undefined,
                    q: undefined,
                    item: undefined,
                  })
                }
              />
            }
          />
        }
        refreshing={refreshing}
        onRefresh={refresh}
        aside={
          two ? (
            chosen ? (
              <View style={styles.pane}>{opener(chosen)}</View>
            ) : (
              <View />
            )
          ) : undefined
        }
        overlay={
          // On two panes the message stands at the foot of the list's column, clear of the pane's Remove (design L3).
          <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.toastRoom, { paddingHorizontal: layout.gutter }]}>
            <View pointerEvents="box-none" style={[styles.grow, { width: layout.contentWidth }]}>
              <View pointerEvents="box-none" style={[styles.fill, { width: two ? (layout.contentWidth - space.xxl) / 2 : layout.contentWidth }]}>
                <Toast
                  text={removal.toast?.text ?? null}
                  action={removal.toast?.action}
                  onDone={() => setToast(null)}
                />
              </View>
            </View>
          </View>
        }
      >
        <View style={styles.page}>
          {list && list.items.length > 0 ? (
            <FindField
              ref={field}
              value={query}
              onChange={setQuery}
              active={finding || query.length > 0}
              onFocus={() => setFinding(true)}
              onCancel={cancel}
              onSubmit={() => items[0] && open(items[0])}
              placeholder="Find in Saved"
              label="Find in Saved"
              hint="Finds your saved sections and questions as you type"
            />
          ) : null}
          <SavedList
            list={list}
            failure={failure}
            onRetry={retry}
            filter={live}
            onLabel={setLabel}
            onKind={setKind}
            onClear={() => {
              setQuery("");
              router.setParams({
                label: undefined,
                kind: undefined,
                q: undefined,
              });
            }}
            onOpen={open}
            selected={two ? chosenId : undefined}
            onToday={
              today
                ? () =>
                    router.push({
                      pathname: "/topic/[slug]",
                      params: { slug: today.slug },
                    })
                : null
            }
          />
        </View>
      </AppScreen>
      {two ? null : (
        <Sheet
          open={!!chosen}
          onClose={() => setOpened(null)}
          colors={CREAM}
          accessibilityLabel={chosen?.title}
          closeLabel="Close the saved item"
        >
          {chosen ? opener(chosen) : null}
        </Sheet>
      )}
      <SaveSheet
        view={sheet.view}
        onClose={sheet.close}
        onPick={sheet.pick}
        onType={sheet.type}
        onName={sheet.name}
        onTypeName={sheet.typeName}
        onSave={() => void sheet.save()}
        onRemove={sheet.remove}
        onRetry={sheet.retry}
      />
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  page: { gap: space.lg },
  toastRoom: { alignItems: "center" },
  grow: { flex: 1 },
  fill: { flex: 1, alignSelf: "flex-start" },
  // Shrinks to the room the sticky pane leaves, so the item's words scroll and its foot stays in view.
  pane: {
    flexShrink: 1,
    minHeight: 0,
    backgroundColor: readerTheme.paper.page,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: 20,
    padding: space.xxl,
  },
});
