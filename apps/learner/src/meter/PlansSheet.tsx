import type { Meter, Plan } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, Sheet, StatePanel, useSheetLayout } from '@skillrx/ui';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { restoreLink } from '../checkout/restore';
import { PlansNotice } from '../checkout/PlansNotice';
import { defaultChoice, figuresFor, footLines, heldPlanLine, plansOnSale, renewalLine, storeOsOf, storeWords, waitingFoot, type PlanFigures } from '../checkout/storeWords';
import { useHeldPlan } from '../checkout/useHeldPlan';
import { useStorePrices } from '../checkout/useStorePrices';
import { OFFLINE_COPY } from '../states/copy';
import type { Subscribe } from '../checkout/useSubscribe';
import { freeResetLabel } from './model';
import { PlanOption } from './PlanOption';
import { PlansAction } from './PlansAction';
import { usePlans } from './usePlans';
import { DueCardsButton } from '../recall/DueCardsButton';

interface Props {
  open: boolean;
  /** `limit`: free time ran out in the reader (board "Limit"); `browse`: opened from Today's "Plans". */
  reason: 'limit' | 'browse';
  meter: Meter | null;
  onClose: () => void;
  /** At the limit, "Back to Today": leave the reader. "Not now" only ever closes the sheet. */
  onLeave?: () => void;
  /** Buying a plan (R1-09), owned by the screen so a pending payment outlives the sheet. */
  subscribe: Subscribe;
}

/**
 * The plans (boards "Limit" on phones, "Plans, web" on tablet and web, "Store purchase" in the apps): a bottom sheet
 * over the note on phones, a centred card on wider screens (the one `Sheet`). Plan names and the badge come from the
 * server. In the apps the prices are the store's own (RevenueCat's offering, R1-160 rule 1): the plans draw at once and
 * only the prices wait, at most 4 s, then "Couldn't reach the App Store" with Try again (rule 2). The web keeps the
 * server's prices and pays by web checkout (R1-09). With no store product or keys the main button says "Checkout opens
 * soon" at the server's prices (rule 8). Restore purchases sits beside the leave link in the apps (rules 4 to 7). A
 * payment or restore in progress, failed or found shows its state here (board "States"). At the limit, cards due today
 * are one tap away ("Do your N due cards now · free", R1-07): recall is never metered. In the apps a plan the store does
 * not sell is left out (review M4), and a doctor whose open plan is a web plan or a grant is shown that plan's line in
 * place of the store's buy button (review H1: a store purchase would start a second plan over it).
 */
export function PlansSheet({ open, reason, meter, onClose, onLeave, subscribe }: Props) {
  const d = useSheetLayout();
  const { load, retry } = usePlans(open);
  const [chosen, setChosen] = useState<string | null>(null);
  const data = load.state === 'ready' ? load.data : null;
  const wide = d.kind === 'dialog';
  const os = storeOsOf(Platform.OS);
  const words = storeWords(os);
  const minutes = data?.freeMinutesPerDay ?? (meter ? Math.round(meter.allowanceSeconds / 60) : null);
  const title = reason === 'limit' ? (minutes ? `That’s today’s ${minutes} free minutes` : "That’s today’s free time") : 'Plans';
  const body =
    reason === 'limit'
      ? `Your place is saved. ${freeResetLabel(meter?.resetsAt ?? null, new Date())}.`
      : `${minutes === 0 ? '' : `Free reading is ${minutes ?? 15} minutes a day. `}A plan opens everything, on every device.`;

  // The store sells here: a native build with its keys, and a server that hears of store purchases.
  const storeOn = subscribe.via === 'store' && subscribe.supported && !!data?.storeAvailable;
  const prices = useStorePrices(open && storeOn);
  const held = useHeldPlan(open && storeOn);
  const heldLine = held.kind === 'held' ? heldPlanLine(held.entitlement) : null;
  // Waiting for the store's prices, or for the server's word on a plan the doctor may already have (H1).
  const waiting = storeOn && (prices.load.kind === 'loading' || prices.load.kind === 'off' || held.kind === 'checking');
  const unreachable = storeOn && prices.load.kind === 'unreachable';
  const storePrices = storeOn && prices.load.kind === 'prices' ? prices.load.prices : null;
  const offered = data ? plansOnSale(data.plans, storePrices) : [];
  const figures = data ? figuresFor(offered, storePrices ? { kind: 'store', prices: storePrices } : waiting ? { kind: 'loading' } : { kind: 'server' }) : {};
  // The first choice is the recommended plan the store sells, else the first it sells (M4); a plan it stops offering is let go.
  const choice = defaultChoice(offered, chosen);
  useEffect(() => {
    if (choice !== chosen) setChosen(choice);
  }, [choice, chosen]);

  const plan = offered.find((p) => p.id === choice);
  const planFigures = plan ? figures[plan.id] ?? null : null;
  const canBuy = subscribe.supported && (subscribe.via === 'store' ? !!storePrices && held.kind === 'none' : !!data?.checkoutAvailable);
  const { phase } = subscribe;
  const busy = phase.kind === 'busy';
  const label = waiting
    ? words.gettingPrices
    : !canBuy
      ? 'Checkout opens soon'
      : busy
        ? subscribe.via === 'store' ? 'Opening the store…' : 'Opening checkout…'
        : `Continue with ${plan?.name ?? 'a plan'}`;
  const renewal = storePrices && plan && planFigures ? renewalLine(plan.name, plan.period, planFigures.price, os) : null;
  const foot = unreachable || heldLine ? null : waiting ? waitingFoot(Platform.OS, wide) : footLines({ canBuy, via: subscribe.via, os: Platform.OS, renewal });
  const restore = subscribe.canRestore && !!data?.storeAvailable ? restoreLink(phase, os) : null;

  return (
    <Sheet open={open} onClose={onClose} closeLabel="Close the plans" accessibilityLabel={title}>
      {/* The ✕ at every size (the Sheet's, round 2 A43), and the text actions at the foot. */}
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={[styles.body, wide && styles.bodyWide]}>{body}</Text>
        {unreachable ? (
          <PlansNotice announce="alert" title={words.unreachable.title} body={words.unreachable.body} action={{ label: 'Try again', onPress: prices.retry }} />
        ) : (
          <Plans load={load} plans={offered} figures={figures} chosen={choice} wide={wide} onChoose={setChosen} onRetry={retry} />
        )}
        {data ? (
          <>
            {/* What a plan opens, as a checklist (never a run-on line): two columns on tablet and web, one on phones. */}
            {unreachable ? null : (
              <View style={styles.grid} accessibilityRole="list">
                {data.benefits.map((b) => (
                  <View key={b} style={[styles.cell, wide && styles.half]}>
                    <Text style={styles.tick} aria-hidden accessibilityElementsHidden importantForAccessibility="no">✓</Text>
                    <Text style={styles.benefit}>{b}</Text>
                  </View>
                ))}
              </View>
            )}
            <PlansAction
              subscribe={subscribe}
              os={os}
              label={label}
              canPress={canBuy && !!plan && !!planFigures && !waiting}
              onBuy={() => plan && subscribe.start(plan)}
              showButton={!unreachable}
              held={heldLine}
              foot={foot}
            />
          </>
        ) : null}
        {reason === 'limit' ? <DueCardsButton open={open} onLeave={onClose} /> : null}
        <View style={styles.links}>
          {reason === 'limit' && onLeave ? <Button variant="link" label="Back to Today" onPress={onLeave} /> : <Button variant="link" label="Not now" onPress={onClose} />}
          {restore ? <Button variant="link" label={restore.label} disabled={restore.disabled} onPress={subscribe.restore} /> : null}
        </View>
      </ScrollView>
    </Sheet>
  );
}

/** The plan choices, or their loading shapes, or why they did not load with Try again. */
function Plans({ load, plans, figures, chosen, wide, onChoose, onRetry }: { load: ReturnType<typeof usePlans>['load']; plans: Plan[]; figures: Record<string, PlanFigures | null>; chosen: string | null; wide: boolean; onChoose: (id: string) => void; onRetry: () => void }) {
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
        title={load.offline ? OFFLINE_COPY.title : "Couldn’t load the plans"}
        body={load.offline ? OFFLINE_COPY.body : 'Your place is saved. Try again.'}
        actions={[{ label: 'Try again', onPress: onRetry }]}
      />
    );
  return (
    <View accessibilityRole="radiogroup" style={wide ? styles.plansWide : styles.plans}>
      {plans.map((p) => <PlanOption key={p.id} plan={p} figures={figures[p.id] ?? null} chosen={p.id === chosen} wide={wide} onChoose={() => onChoose(p.id)} />)}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12 },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, paddingRight: 40 },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  bodyWide: { fontSize: type.body.size, lineHeight: type.body.line },
  plans: { gap: 12, paddingTop: 4 },
  plansWide: { flexDirection: 'row', gap: 14, paddingTop: 10 },
  bone: { height: 64, borderRadius: radius.lg, backgroundColor: color.skeleton },
  boneWide: { flex: 1, height: 120 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  cell: { width: '100%', flexDirection: 'row', gap: space.sm, paddingRight: space.sm },
  half: { width: '50%' },
  tick: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.teal },
  benefit: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  links: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', columnGap: space.lg },
});
