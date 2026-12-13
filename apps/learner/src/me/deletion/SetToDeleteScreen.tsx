import { color, font, space, type } from '@skillrx/tokens';
import { Button, Screen } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { BrandRow } from './BrandRow';
import { Group } from './Group';
import { setToDeleteNow } from './hold';
import { FOCUSABLE, NO_RING, useFocusOnArrival } from './useFocusOnArrival';
import { PlanNotice } from './PlanNotice';
import { changeMindLine, spellDay } from './words';

/**
 * Signed out after asking (board DeleteAsked*, rule 7): the date in the first line, how to change your mind, and
 * that the same number can start again after it. Welcome's frame: brand row, no ←, one button "Done" to Welcome. A
 * store plan that still renews is said again: this is the last screen that can say it. Needs no session: the date is
 * carried from the answer to the ask, so opened any other way (a reload) it goes to Welcome.
 */
export function SetToDeleteScreen() {
  const s = setToDeleteNow();
  const title = useFocusOnArrival();
  if (!s) return <Redirect href="/" />;
  const day = spellDay(s.dueOn);
  const done = <Button label="Done" onPress={() => router.replace('/')} />;
  return (
    <Screen kind="form" card footer={done}>
      <BrandRow />
      <Text ref={title} accessibilityRole="header" style={[styles.h1, NO_RING]} {...FOCUSABLE}>{'Your account is set to\u00A0be\u00A0deleted'}</Text>
      <Text style={styles.lede}>
        It is deleted for good on <Text style={styles.strong}>{day}</Text>. You are signed out, and your reminders have stopped.
      </Text>
      <PlanNotice note={s.planStrip ? { kind: 'strip', text: s.planStrip } : null} store={s.store} />
      <Group title="If you change your mind" text={changeMindLine(s.dueOn)} />
      <Group title={`After ${day}`} text="You can start again with the same number. It will be a new account." />
    </Screen>
  );
}

const styles = StyleSheet.create({
  h1: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, letterSpacing: -0.3, color: color.ink },
  lede: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary },
  strong: { fontFamily: font.uiSemibold, color: color.ink },
});
