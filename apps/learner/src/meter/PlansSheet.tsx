import type { Meter, PlansResponse } from '@skillrx/contracts';
import { color, font, radius, touchTarget, type } from '@skillrx/tokens';
import { StatePanel, useDialogLayout } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CheckoutNotice } from '../checkout/CheckoutNotice';
import { noticeFor, payLine } from '../checkout/model';
import { OFFLINE_TITLE } from '../states/copy';
import type { Subscribe } from '../checkout/useSubscribe';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { whenBack } from './model';
import { PlanOption } from './PlanOption';
import { usePlans } from './usePlans';
import { DueCardsButton } from '../recall/DueCardsButton';

interface Props {
  open: boolean;
  /** `limit`: free time ran out in the reader (board "Limit"); `browse`: opened from Today's "Plans". */
  reason: 'limit' | 'browse';
  meter: Meter | null;
  onClose: () => void;
  /** "Come back tomorrow": leave the reader for Today. */
  onLeave?: () => void;
  /** Buying a plan (R1-09), owned by the screen so a pending payment outlives the sheet. */
  subscribe: Subscribe;
}

/**
 * The plans (boards "Limit" on phones, "Plans, web" on tablet and web): a bottom sheet over the note on phones, a
 * centred dialog on wider screens, from the layout seam. Plans and prices come from the server. "Continue with Yearly"
 * opens web checkout (R1-09) where the server has it configured and this app can take a payment (the web); otherwise
 * the main button says "Checkout opens soon" and does nothing, and the sheet says so plainly (native, until store
 * purchase exists). A payment in progress or failed shows its state here (board "States"). At the limit, cards due
 * today are one tap away ("Do your N due cards now · free", R1-07): recall is never metered.
 */
export function PlansSheet({ open, reason, meter, onClose, onLeave, subscribe }: Props) {
  const d = useDialogLayout();
  const { bottom } = useSafeAreaInsets();
  const { load, retry } = usePlans(open);
  const [chosen, setChosen] = useState<string | null>(null);
  const data = load.state === 'ready' ? load.data : null;
  useEffect(() => {
    if (data && !chosen) setChosen((data.plans.find((p) => p.recommended) ?? data.plans[0])?.id ?? null);
  }, [data, chosen]);
  const wide = d.kind === 'dialog';
  const back = whenBack(meter?.resetsAt ?? null, new Date());
  const minutes = data?.freeMinutesPerDay ?? (meter ? Math.round(meter.allowanceSeconds / 60) : null);
  const title = reason === 'limit' ? (minutes ? `That's today's ${minutes} free minutes` : "That's today's free time") : 'Plans';
  const body =
    reason === 'limit'
      ? `${wide ? 'You stopped at the end of a block, so nothing is cut off.' : 'Your place is saved.'}${back ? ` Free time comes back ${back}.` : ''}`
      : `${minutes === 0 ? '' : `Free reading is ${minutes ?? 15} minutes a day. `}A plan opens everything, on every device.`;
  const plan = data?.plans.find((p) => p.id === chosen);
  const canBuy = subscribe.supported && !!(subscribe.via === 'store' ? data?.storeAvailable : data?.checkoutAvailable);
  const { phase } = subscribe;
  const busy = phase.kind === 'busy';

  const card = (
    <View
      accessibilityViewIsModal
      accessibilityRole="none"
      accessibilityLabel={title}
      style={[wide ? styles.dialog : styles.sheet, { width: d.width, paddingHorizontal: d.gutter, paddingBottom: (wide ? 32 : 24) + (wide ? 0 : bottom) }]}
    >
      {wide ? (
        <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={styles.close}>
          <Text style={styles.x}>✕</Text>
        </Pressable>
      ) : (
        <View style={styles.handleRow}>
          <View style={styles.handle} />
        </View>
      )}
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text accessibilityRole="header" style={wide ? styles.titleWide : styles.title}>{title}</Text>
        <Text style={[styles.body, wide && styles.bodyWide]}>{body}</Text>
        <Plans data={data} load={load} chosen={chosen} wide={wide} onChoose={setChosen} onRetry={retry} />
        {data ? (
          <>
            <View style={wide ? styles.grid : undefined}>
              {wide ? (
                data.benefits.map((b) => <Text key={b} style={[styles.benefit, styles.cell]}>{`✓  ${b}`}</Text>)
              ) : (
                <Text style={styles.benefit}>{`✓ ${data.benefits.join(' · ')}`}</Text>
              )}
            </View>
            {noticeFor(phase) ? (
              <CheckoutNotice phase={phase} onRetry={subscribe.retry} />
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !canBuy || busy, busy }}
                disabled={!canBuy || busy || !plan}
                onPress={() => plan && subscribe.start(plan)}
                style={({ pressed }) => [styles.primary, !canBuy && styles.primaryOff, (pressed || busy) && canBuy && styles.dim]}
              >
                <Text style={canBuy ? styles.primaryText : styles.primaryOffText}>{!canBuy ? 'Checkout opens soon' : busy ? (subscribe.via === 'store' ? 'Opening the store…' : 'Opening checkout…') : `Continue with ${plan?.name ?? 'a plan'}`}</Text>
              </Pressable>
            )}
            <Text style={styles.small}>
              {payLine(canBuy, subscribe.via, Platform.OS)}
            </Text>
          </>
        ) : null}
        {reason === 'limit' ? <DueCardsButton open={open} onLeave={onClose} /> : null}
        <View style={styles.links}>
          <Pressable accessibilityRole="button" onPress={reason === 'limit' && onLeave ? onLeave : onClose} style={styles.link}>
            <Text style={styles.linkText}>{reason === 'limit' ? (back?.startsWith('tomorrow') ? 'Come back tomorrow' : 'Come back later') : 'Not now'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );

  return (
    <Modal visible={open} transparent animationType={wide ? 'fade' : 'slide'} onRequestClose={onClose}>
      <View style={[styles.backdrop, wide ? styles.center : styles.bottom]}>
        <Pressable accessibilityLabel="Close the plans" onPress={onClose} style={StyleSheet.absoluteFill} />
        {card}
      </View>
    </Modal>
  );
}

/** The plan choices, or their loading shapes, or why they did not load with Try again. */
function Plans({ data, load, chosen, wide, onChoose, onRetry }: { data: PlansResponse | null; load: ReturnType<typeof usePlans>['load']; chosen: string | null; wide: boolean; onChoose: (id: string) => void; onRetry: () => void }) {
  if (load.state === 'loading')
    return (
      <View style={wide ? styles.plansWide : styles.plans} accessibilityRole="progressbar" accessibilityLabel="Loading the plans">
        {[0, 1].map((i) => <View key={i} style={[styles.bone, wide && styles.boneWide]} />)}
      </View>
    );
  if (load.state === 'failed')
    return (
      <StatePanel
        framed={false}
        announce={load.offline ? 'status' : 'alert'}
        title={load.offline ? OFFLINE_TITLE : "Couldn't load the plans."}
        body={load.offline ? "The plans load as soon as you're back. Your place is saved." : 'Your place is saved. Try again.'}
        actions={[{ label: 'Try again', onPress: onRetry }]}
      />
    );
  return (
    <View accessibilityRole="radiogroup" style={wide ? styles.plansWide : styles.plans}>
      {data!.plans.map((p) => <PlanOption key={p.id} plan={p} chosen={p.id === chosen} wide={wide} onChoose={() => onChoose(p.id)} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,27,45,0.35)' },
  center: { alignItems: 'center', justifyContent: 'center', padding: 24 },
  bottom: { justifyContent: 'flex-end' },
  sheet: { backgroundColor: color.surface, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingTop: 10, maxHeight: '80%' },
  dialog: { backgroundColor: color.surface, borderRadius: 22, paddingTop: 32, maxHeight: '92%', shadowColor: color.ink, shadowOpacity: 0.3, shadowRadius: 30, shadowOffset: { width: 0, height: 20 }, elevation: 12 },
  close: { position: 'absolute', top: 16, right: 16, width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  x: { fontFamily: font.ui, fontSize: type.title.size, color: color.textSecondary },
  handleRow: { alignItems: 'center', paddingBottom: 12 },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: color.control },
  content: { gap: 12 },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  titleWide: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  bodyWide: { fontSize: type.body.size, lineHeight: type.body.line },
  plans: { gap: 12, paddingTop: 4 },
  plansWide: { flexDirection: 'row', gap: 14, paddingTop: 10 },
  bone: { height: 64, borderRadius: radius.lg, backgroundColor: color.skeleton },
  boneWide: { flex: 1, height: 120 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  cell: { width: '50%' },
  benefit: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  primary: { minHeight: 52, borderRadius: radius.lg, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  primaryOff: { backgroundColor: color.meterTint },
  primaryOffText: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.textSecondary },
  primaryText: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.onAccent },
  dim: { opacity: 0.85 },
  small: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted, textAlign: 'center' },
  links: { flexDirection: 'row', justifyContent: 'center' },
  link: { minHeight: touchTarget, justifyContent: 'center', paddingHorizontal: 12 },
  linkText: { fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
});
