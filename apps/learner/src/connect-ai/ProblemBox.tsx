import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { type ConsentProblem, PROBLEM_WORDS } from './words';

/** Why the page cannot go on, and the one thing to do about it. */
export function ProblemBox({ problem, onRetry, onSignOut }: { problem: ConsentProblem; onRetry: () => void; onSignOut: () => void }) {
  const w = PROBLEM_WORDS[problem];
  return (
    <View style={styles.box} accessibilityRole="alert">
      <Text accessibilityRole="header" style={styles.title}>{w.title}</Text>
      <Text style={styles.body}>{w.body}</Text>
      {problem === 'notAdmin' ? <Button label="Sign out" onPress={onSignOut} /> : null}
      {problem === 'offline' || problem === 'other' ? <Button label="Try again" onPress={onRetry} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: space.md, padding: space.lg + 2, borderRadius: radius.xl, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
});
