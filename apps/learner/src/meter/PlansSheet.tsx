import type { Meter, Plan } from '@skillrx/contracts';
import { color, font, openNotes, radius, space, type } from '@skillrx/tokens';
import { Button, Sheet, StatePanel, useSheetLayout } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { restoreLink } from '../checkout/restore';
import { PlansNotice } from '../checkout/PlansNotice';
import { defaultChoice, footLines, heldPlanLine, planOpen, plansOffer, renewalLine, storeOsOf, storeWords, waitingFoot, type PlanFigures } from '../checkout/storeWords';
import { useHeldPlan } from '../checkout/useHeldPlan';
import { useStorePrices } from '../checkout/useStorePrices';
import { OFFLINE_COPY } from '../states/copy';
import type { Subscribe } from '../checkout/useSubscribe';
import { backLine, buySoonLine, sheetLook, untilReset } from './limitView';
import { HerDates } from './dates/HerDates';
import { dailyTimeSet } from './dates/roadView';
import { useFinishes } from './dates/useFinishes';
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
 *
 * Opened to browse, the page starts with her own dates (R1-301, `HerDates`): where free reading ends her notes, where
 * more time a day would, and her exam. Where free reading is enough it says so, and staying on it is what leads. A plan
 * started here sets the daily time she chose. With no dates to show (a plan is open, setup unfinished, all read, or
 * they could not be read) the plans stand alone as before.
 */
export function PlansSheet({ open, reason, meter, due = null, onClose, onLeave, subscribe }: Props) {
  const d = useSheetLayout();
  const { load, retry } = usePlans(open);
  const [chosen, setChosen] = useState<string | null>(null);
  const data = load.state === 'ready' ? load.data : null;
  const wide = d.kind === 'dialog';
  const { bottom } = useSafeAreaInsets();
  const her = useFinishes(open && reason === 'browse');
  const paper = reason === 'browse' && (her.loading || her.dates !== null);
  const enough = paper && her.dates?.kind === 'enough';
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

  // While a payment is on its way the page holds the time that was sent with it, whatever was picked since.
  const sent = busy || (phase.kind === 'pending' && phase.via !== 'restore');
  const daily = (sent ? subscribe.dailyMinutes : null) ?? her.minutes;
  const setsTime = sent ? subscribe.dailyMinutes : paper && look.button !== null && canBuy ? dailyTimeSet(her.dates, her.minutes) : null;

  return (
    <Sheet open={open} onClose={onClose} closeLabel="Close the plans" accessibilityLabel={her.dates && paper ? her.dates.title : title} bleed={paper} colors={paper ? PAPER_SHEET : undefined}>
      {/* The ✕ at every size (the Sheet's, round 2 A43), and the text actions at the foot. */}
      <ScrollView contentContainerStyle={paper ? null : styles.content} bounces={false}>
        {paper ? <HerDates dates={her.dates} minutes={daily} onChoose={her.choose} locked={sent} /> : null}
        <View style={paper ? [styles.under, { paddingHorizontal: d.gutter, paddingBottom: wide ? space.xl : space.md + bottom }] : styles.content}>
          {paper ? null : (
            <>
              <Text accessibilityRole="header" style={[styles.title, limit && styles.titleLimit]}>{title}</Text>
              <Text style={[styles.body, wide && styles.bodyWide, limit && styles.centred]}>{body}</Text>
            </>
          )}
          {look.recall === 'show' && due ? <LimitRecall due={due} onLeave={onClose} /> : null}
          {look.recall === 'wait' ? (
            <Plans load={{ state: 'loading' }} plans={[]} figures={{}} chosen={null} wide={wide} low={paper} onChoose={setChosen} onRetry={retry} />
          ) : unreachable ? (
            <PlansNotice announce="alert" title={words.unreachable.title} body={words.unreachable.body} action={{ label: 'Try again', onPress: prices.retry }} />
          ) : (
            <Plans load={load} plans={offered} figures={figures} chosen={choice} wide={wide} low={paper} onChoose={setChosen} onRetry={retry} />
          )}
          {data && look.recall !== 'wait' ? (
            <>
              {/* What a plan opens, as a checklist (never a run-on line): two columns on tablet and web, one on phones. */}
              {paper && !unreachable ? <Text style={styles.body}>{setsTime ? `${OPENS} Starting a plan sets your daily time to ${setsTime} min.` : OPENS}</Text> : null}
              {unreachable || limit || paper ? null : (
                <View style={styles.grid} accessibilityRole="list">
                  {data.benefits.map((b) => (
                    <View key={b} style={[styles.cell, wide && styles.half]}>
                      <Text style={styles.tick} aria-hidden accessibilityElementsHidden importantForAccessibility="no">✓</Text>
                      <Text style={styles.benefit}>{b}</Text>
                    </View>
                  ))}
                </View>
              )}
              {enough ? <Button label="Stay on free reading" onPress={onClose} /> : null}
              <PlansAction
                subscribe={subscribe}
                os={os}
                label={label}
                canPress={canBuy && !!plan && !!planFigures && !waiting}
                onBuy={() => plan && subscribe.start(plan, setsTime)}
                onRetry={() => subscribe.retry(setsTime)}
                showButton={look.button !== null}
                outlined={look.button === 'outlined' || enough}
                held={look.held ? heldLine : null}
                foot={foot}
              />
            </>
          ) : null}
          <View style={styles.links}>
            {reason === 'limit' && onLeave ? <Button variant="link" label="Back to Today" onPress={onLeave} /> : enough && data ? null : <Button variant="link" label="Not now" onPress={onClose} />}
            {restore ? <Button variant="link" label={restore.label} disabled={restore.disabled} onPress={subscribe.restore} /> : null}
          </View>
        </View>
      </ScrollView>
    </Sheet>
  );
}

/** The plan choices, or their loading shapes, or why they did not load with Try again. */
function Plans({ load, plans, figures, chosen, wide, low, onChoose, onRetry }: { load: ReturnType<typeof usePlans>['load']; plans: Plan[]; figures: Record<string, PlanFigures | null>; chosen: string | null; wide: boolean; /** Under her dates the plans are rows on every size, side by side where there is room. */ low: boolean; onChoose: (id: string) => void; onRetry: () => void }) {
  if (load.state === 'loading')
    return (
      <View style={wide ? styles.plansWide : styles.plans} accessibilityRole="progressbar" accessibilityLabel="Loading the plans">
        {[0, 1].map((i) => <View key={i} style={[styles.bone, wide && (low ? styles.beside : styles.boneWide)]} />)}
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
      {plans.map((p) => (
        <View key={p.id} style={wide && styles.beside}>
          <PlanOption plan={p} figures={figures[p.id] ?? null} chosen={p.id === chosen} wide={wide && !low} onChoose={() => onChoose(p.id)} />
        </View>
      ))}
    </View>
  );
}

/** The Plans page's strip above her dates is their paper; the rest of the sheet is the app's. */
const PAPER_SHEET = { surface: openNotes.night[1], scrim: color.scrim, handle: openNotes.sand, close: color.textSecondary };
/** What a plan opens, said once under the prices where her dates stand above them (Benson, 26 Dec 2026). */
const OPENS = 'Every note, question and explanation, on phone, tablet and web.';

const styles = StyleSheet.create({
  under: { backgroundColor: color.surface, paddingTop: space.lg, gap: 12 },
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
  beside: { flex: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 },
  cell: { width: '100%', flexDirection: 'row', gap: space.sm, paddingRight: space.sm },
  half: { width: '50%' },
  tick: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.teal },
  benefit: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  links: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', columnGap: space.lg },
});
