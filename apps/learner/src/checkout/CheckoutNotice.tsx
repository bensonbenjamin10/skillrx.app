import { color, font, radius, touchTarget } from '@skillrx/tokens';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { elapsedLabel } from './model';
import type { SubscribePhase } from './useSubscribe';

/**
 * The payment states on the plans (board "States"): UPI pending ("Waiting for your UPI app to confirm", checking with
 * a running clock; the doctor may keep reading) and failed ("You weren't charged", Try again, Use another method).
 * A doctor whose store plan renews is told so instead of paying twice. Nothing for any other phase: a doctor who closed the checkout cancelled, which is not an error.
 */
export function CheckoutNotice({ phase, onRetry }: { phase: SubscribePhase; onRetry: () => void }) {
  const since = phase.kind === 'pending' ? phase.since : null;
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (since === null) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [since]);

  if (since !== null)
    return (
      <View style={styles.box} accessibilityLiveRegion="polite">
        <Text style={styles.lead}>Waiting for your UPI app to confirm.</Text>
        <Text style={styles.note}>Keep reading meanwhile. We'll open everything the moment it clears; no restart.</Text>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{`Checking · ${elapsedLabel(now - since)}`}</Text>
        </View>
      </View>
    );
  if (phase.kind === 'storeActive')
    return (
      <View style={styles.box} accessibilityLiveRegion="polite">
        <Text style={styles.lead}>Your plan from the App Store or Google Play already renews. Everything is open.</Text>
        <Text style={styles.note}>Manage it in your store's subscriptions.</Text>
      </View>
    );
  if (phase.kind !== 'failed') return null;
  return (
    <View style={styles.box} accessibilityLiveRegion="assertive">
      <Text style={styles.lead}>The payment didn't go through. You weren't charged.</Text>
      <Pressable accessibilityRole="button" onPress={onRetry} style={({ pressed }) => [styles.primary, pressed && styles.dim]}>
        <Text style={styles.primaryText}>Try again</Text>
      </Pressable>
      <Pressable accessibilityRole="button" onPress={onRetry} style={styles.link}>
        <Text style={styles.linkText}>Use another method</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 10, paddingTop: 4 },
  lead: { fontFamily: font.ui, fontSize: 15, lineHeight: 21, color: color.ink },
  note: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.textSecondary },
  chip: { alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 18, backgroundColor: color.meterTint },
  chipText: { fontFamily: font.ui, fontSize: 13, color: color.textSecondary },
  primary: { minHeight: touchTarget, borderRadius: radius.lg, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  primaryText: { fontFamily: font.uiSemibold, fontSize: 15, color: color.onAccent },
  link: { minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
  linkText: { fontFamily: font.ui, fontSize: 14, color: color.textSecondary },
  dim: { opacity: 0.85 },
});
