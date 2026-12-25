import { color, openNotes, space } from '@skillrx/tokens';
import { AppScreen, StatePanel, StatusStrip, useMeLayout } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTabBack } from '../../library/useTabBack';
import { usePageTitle } from '../../nav/usePageTitle';
import { useOnline } from '../../network/useOnline';
import { useInFront } from '../../open/useInFront';
import { errorBody, noAnswerCopy } from '../../states/failure';
import { useAppChrome } from '../../today/useAppChrome';
import { KeptNotes, KEPT_WORDS, type KeptKind } from './KeptNotes';
import { ListOver } from './ListOver';
import { MeBand } from './MeBand';
import { MeColumns } from './MeColumns';
import { MeHead } from './MeHead';
import { MeLoading } from './MeLoading';
import { partsOf, type Part } from './model';
import { NameSheet } from './NameSheet';
import { PartsList } from './PartsList';
import { SettingsList } from './SettingsList';
import { useMe } from './useMe';

type Open = KeptKind | 'parts' | 'name' | null;

/**
 * Me (ADR-0042 point 6, the Open notes boards): where the plan stands, this week, what she kept, how far she is in each
 * part of the book, and her settings, on one panel over the opening's moving notes. One column on a phone, two on a
 * tablet, three on the web.
 */
export function MeScreen() {
  const { load, retry, refresh, reload, refreshing, stale } = useMe();
  const [open, setOpen] = useState<Open>(null);
  // The list stays drawn while it fades away.
  const [last, setLast] = useState<Open>(null);
  if (open && open !== last) setLast(open);
  const l = useMeLayout();
  const front = useInFront();
  const online = useOnline();
  usePageTitle('Me');
  useTabBack();
  const ready = load.state === 'ready' ? load.data : null;
  const { nav, sheets, banner, openSwitch, openPlans, covered } = useAppChrome('me', ready ? refresh : retry, reload);
  const close = () => setOpen(null);

  if (ready && !ready.finished) return <Redirect href="/start" />;

  const parts = ready?.plan ? partsOf(ready.plan) : [];
  const toPart = (p: Part) => {
    const n = ready?.partAt.get(p.title);
    if (n) router.push({ pathname: '/library/part/[number]', params: { number: String(n) } });
    else router.push('/library');
  };
  const failure = load.state === 'failed' ? load.failure : null;
  const none = failure ? noAnswerCopy(failure) : null;
  return (
    <>
      {front ? <StatusBar style="light" /> : null}
      <AppScreen edge sky={openNotes.night[0]} nav={nav} overlay={banner} refreshing={refreshing} onRefresh={refresh}>
        <MeBand front={front && !covered && !open} />
        <View style={[styles.panel, { marginTop: -l.overlap, borderTopLeftRadius: l.overlap, borderTopRightRadius: l.overlap, paddingTop: l.panel.padTop }]}>
          <View style={{ width: l.panel.width }}>
            {failure ? (
              // Nothing loaded, and she can still change a setting or sign out.
              <View style={{ gap: space.xxl }}>
              <StatePanel
                announce="status"
                title={none?.title ?? 'Couldn’t load your page'}
                body={none?.body ?? errorBody(failure.kind === 'other' ? failure : { cause: 'server', ref: null })}
                actions={[{ label: none?.action ?? 'Try again', onPress: retry }]}
              />
              <SettingsList data={null} onPlans={openPlans} />
              </View>
            ) : !ready ? (
              <MeLoading />
            ) : (
              <View style={{ gap: l.columns === 1 ? space.lg : space.xxl }}>
                {stale || !online ? <StatusStrip text={online ? 'This may not be up to date.' : 'You’re offline. This is from your last visit.'} action={{ label: 'Try again', onPress: refresh }} /> : null}
                <MeHead name={ready.name} role={ready.role} onName={() => setOpen('name')} />
                <MeColumns data={ready} parts={parts} onGoal={openSwitch} onPlans={openPlans} onList={setOpen} onRetry={refresh} onPart={toPart} />
              </View>
            )}
          </View>
        </View>
      </AppScreen>
      {ready ? (
        <>
          <NameSheet open={open === 'name'} name={ready.name} onClose={close} onSaved={reload} />
          <ListOver name={last === 'marks' || last === 'wrong' ? KEPT_WORDS[last].title : 'Your progress'} open={open !== null && open !== 'name'} onClose={close}>
            {(leave) =>
              last === 'marks' || last === 'wrong' ? (
                <KeptNotes kind={last} kept={ready.kept?.[last] ?? { total: 0, notes: [] }} onClose={close} onNote={(slug) => leave(() => router.push({ pathname: '/topic/[slug]', params: { slug } }))} />
              ) : (
                <PartsList parts={parts} onClose={close} onPart={(p) => leave(() => toPart(p))} />
              )
            }
          </ListOver>
        </>
      ) : null}
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({ panel: { flexGrow: 1, alignItems: 'center', backgroundColor: color.surface, paddingBottom: space.lg } });
