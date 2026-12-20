import type { Meter, Plan } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Button, Sheet, StatePanel, useSheetLayout } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { restoreLink } from '../checkout/restore';
import { PlansNotice } from '../checkout/PlansNotice';
import { defaultChoice, footLines, heldPlanLine, planOpen, plansOffer, renewalLine, storeOsOf, storeWords, waitingFoot, type PlanFigures } from '../checkout/storeWords';
import { useHeldPlan } from '../checkout/useHeldPlan';
import { useStorePrices } from '../checkout/useStorePrices';
import { OFFLINE_COPY } from '../states/copy';
import type { Subscribe } from '../checkout/useSubscribe';
import { backLine, buySoonLine, sheetLook, untilReset } from './limitView';
import { LimitRecall } from './LimitRecall';
import { PlanOption } from './PlanOption';
import { PlansAction } from './PlansAction';
import { usePlans } from './usePlans';

interface Props {
  open: boolean;
  /** `limit`: free time ran out in the reader (board "Limit"); `browse`: opened from Today's "Plans". */
  reason: 'limit' | 'browse';
  meter: Meter | null;
  /**
   * At the limit, today's cards due, from the caller that already read them (the Library's list, the reader), so the
   * sheet's first frame is its last (review H1). Null: not known, and the sheet's middle is one skeleton until it is.
   */
  due?: number | null;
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
 * server's prices and pays by web checkout (R1-09). With no store product or keys the plans show at the server's prices
 * with a line and no button (rule 8; "Checkout opens soon" is never a button, D-89). Restore purchases sits beside the
 * leave link in the apps (rules 4 to 7). A payment or restore in progress, failed or found shows its state here (board
 * "States"). At the limit (R1-179, D-89) cards due today lead ("Recall N cards now · free", filled) and the plan button
 * is outlined; with none due the plan button leads; the benefits checklist is left out there, as the boards draw it.
 * In the apps a plan the store does not sell is left out (review M4), and a doctor whose open plan is a web plan or a
 * grant is shown that plan's line in place of the store's buy button (review H1: a store purchase would start a second
 * plan over it). Restore purchases is not offered to a doctor with an open plan of any kind (design pass F2).
 */
export function PlansSheet({ open, reason, meter, due = null, onClose, onLeave, subscribe }: Props) {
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
      ? `Your place is saved. ${backLine(meter?.resetsAt ?? null)}.`
      : `${minutes === 0 ? '' : `Free reading is ${minutes ?? 15} minutes a day. `}A plan opens everything, on every device.`;

  // The store sells here: a native build with its keys, and a server that hears of store purchases.
  const storeOn = subscribe.via === 'store' && subscribe.supported && !!data?.storeAvailable;
  const prices = useStorePrices(open && storeOn);
  const held = useHeldPlan(open && storeOn);
  const heldLine = held.kind === 'held' ? heldPlanLine(held.entitlement) : null;
  // Waiting for the store's prices, or for the server's word on a plan the doctor may already have (H1); once the
  // prices are there, only the plans the store sells (U5, F3).
  const { waiting, unreachable, storePrices, offered, figures } = plansOffer(data?.plans ?? [], { storeOn, load: prices.load, heldChecking: held.kind === 'checking' });
  // The first choice is the recommended plan the store sells, else the first it sells (M4); a plan it stops offering is let go.
  const choice = defaultChoice(offered, chosen);
  useEffect(() => {
    if (choice !== chosen) setChosen(choice);
  }, [choice, chosen]);

  const plan = offered.find((p) => p.id === choice);
  const planFigures = plan ? figures[plan.id] ?? null : null;
  const canBuy = subscribe.supported && (subscribe.via === 'store' ? !!storePrices && (held.kind === 'none' || held.kind === 'store') : !!data?.checkoutAvailable);
  const { phase } = subscribe;
  const busy = phase.kind === 'busy';
  // At the limit, which button leads (rules 5 to 7, D-89): Recall when cards are due, else the plan button where the
  // store sells; where it does not sell yet, a line and no button ("Checkout opens soon" is never a button).
  const limit = reason === 'limit';
  const look = sheetLook({ limit, due, canBuy, waiting, unreachable, held: !!heldLine });
  const label = waiting
    ? words.gettingPrices
    : busy
      ? subscribe.via === 'store' ? 'Opening the store…' : 'Opening checkout…'
      : `Continue with ${plan?.name ?? 'a plan'}`;
  const renewal = storePrices && plan && planFigures ? renewalLine(plan.name, plan.period, planFigures.price, os) : null;
  const foot = look.foot === 'waiting' ? waitingFoot(Platform.OS, wide) : look.foot === 'buySoon' ? { lines: [buySoonLine(Platform.OS === 'web')], links: false } : look.foot === 'lines' ? footLines({ canBuy, via: subscribe.via, os: Platform.OS, renewal }) : null;
  // No Restore purchases over an open plan of any kind (design pass F2); "Not now" stays.
  const restore = subscribe.canRestore && !!data?.storeAvailable && !planOpen(held) ? restoreLink(phase, os) : null;
  // The reset passing while the limit sheet is open: free reading is back, so the sheet goes (review L7).
  const close = useRef(onClose);
  close.current = onClose;
  const resetsAt = limit && open ? (meter?.resetsAt ?? null) : null;
  useEffect(() => {
    if (!resetsAt) return;
    const t = setTimeout(() => close.current(), untilReset(resetsAt, Date.now()));
    return () => clearTimeout(t);
  }, [resetsAt]);

  return (
    <Sheet open={open} onClose={onClose} closeLabel="Close the plans" accessibilityLabel={title}>
      {/* The ✕ at every size (the Sheet's, round 2 A43), and the text actions at the foot. */}
      <ScrollView contentContainerStyle={styles.content} bounces={false}>
        <Text accessibilityRole="header" style={[styles.title, limit && styles.titleLimit]}>{title}</Text>
        <Text style={[styles.body, wide && styles.bodyWide, limit && styles.centred]}>{body}</Text>
        {look.recall === 'show' && due ? <LimitRecall due={due} onLeave={onClose} /> : null}
        {look.recall === 'wait' ? (
          <Plans load={{ state: 'loading' }} plans={[]} figures={{}} chosen={null} wide={wide} onChoose={setChosen} onRetry={retry} />
        ) : unreachable ? (
          <PlansNotice announce="alert" title={words.unreachable.title} body={words.unreachable.body} action={{ label: 'Try again', onPress: prices.retry }} />
        ) : (
          <Plans load={load} plans={offered} figures={figures} chosen={choice} wide={wide} onChoose={setChosen} onRetry={retry} />
        )}
        {data && look.recall !== 'wait' ? (
          <>
            {/* What a plan opens, as a checklist (never a run-on line): two columns on tablet and web, one on phones. */}
            {unreachable || limit ? null : (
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
              showButton={look.button !== null}
              outlined={look.button === 'outlined'}
              held={look.held ? heldLine : null}
              foot={foot}
            />
          </>
        ) : null}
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
  centred: { textAlign: 'center' },
  // At the limit the title is centred (board SheetStates); the ✕'s room stays on both sides.
  titleLimit: { textAlign: 'center', paddingLeft: 40 },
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
