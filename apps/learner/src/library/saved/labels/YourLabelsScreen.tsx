import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { BackButton, Screen, StatePanel, Toast } from '@skillrx/ui';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePageTitle } from '../../../nav/usePageTitle';
import { labelCount } from '../model';
import { useSavedLibrary } from '../useSavedLibrary';
import { LabelEditRow } from './LabelEditRow';
import { useYourLabels } from './useYourLabels';

/**
 * Your labels, from "Edit labels" in Library › Saved (board SavedLabelsPhone): up to the server's number of labels,
 * each renamed as it is typed, recoloured, or deleted with Undo; "+ New label (n left)" while there is room. Deleting
 * a label keeps everything in it saved. One column at every size (a form).
 */
export function YourLabelsScreen() {
  usePageTitle('Your labels');
  const { store, list, failure, retry } = useSavedLibrary();
  const edit = useYourLabels(store);
  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/library', params: { view: 'saved' } }));
  const action = useMemo(() => edit.toast?.action, [edit.toast]);
  const max = list?.limits.labels ?? 4;
  const left = max - edit.labels.length - (edit.fresh ? 1 : 0);
  return (
    <Screen kind="form" overlay={<Toast text={edit.toast?.text ?? null} action={action} onDone={() => edit.setToast(null)} />}>
      <View style={styles.top}>
        <BackButton onPress={back} accessibilityLabel="Back to Saved" />
        <Text accessibilityRole="header" aria-level={1} style={styles.h1}>Your labels</Text>
      </View>
      {!list ? (
        failure ? <StatePanel title="Couldn’t load your labels" body="Something went wrong, on our side or with the connection." actions={[{ label: 'Try again', onPress: retry, kind: 'secondary' }]} /> : null
      ) : (
        <View style={styles.list}>
          <Text style={styles.lede}>{`Up to ${max} labels. Names save as you type. Deleting a label keeps everything in it saved.`}</Text>
          {edit.labels.map((l) => (
            <LabelEditRow key={l.id} name={edit.nameOf(l)} colour={l.colour} count={labelCount(list.items, l.id)} onType={(t) => edit.type(l.id, t)} onLeave={() => edit.leave(l.id)} onColour={(c) => edit.recolour(l.id, c)} onDelete={() => edit.remove(l)} />
          ))}
          {edit.fresh ? <LabelEditRow key={edit.fresh.id} name={edit.fresh.name} colour={edit.fresh.colour} count={null} autoFocus onType={(t) => edit.type(edit.fresh!.id, t)} onLeave={() => edit.leave(edit.fresh!.id)} onColour={(c) => edit.recolour(edit.fresh!.id, c)} onDelete={null} /> : null}
          {edit.fault ? <Text accessibilityRole="alert" style={styles.fault}>{edit.fault}</Text> : null}
          {left > 0 && !edit.fresh ? (
            <Pressable accessibilityRole="button" onPress={edit.add} style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
              <Text style={styles.addText}>{`+ New label (${left} left)`}</Text>
            </Pressable>
          ) : null}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.lg },
  h1: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  list: { gap: space.md },
  lede: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  fault: { fontFamily: font.ui, fontSize: type.caption.size, color: color.amberText },
  add: { minHeight: touchTarget + space.md, alignItems: 'center', justifyContent: 'center', borderRadius: radius.lg, borderWidth: 1, borderStyle: 'dashed', borderColor: color.teal },
  pressed: { opacity: 0.7 },
  addText: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.tealText },
});
