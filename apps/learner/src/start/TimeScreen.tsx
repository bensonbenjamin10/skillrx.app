import type { PublicPathPreview } from '@skillrx/contracts';
import { Button } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { MOOD } from '../open/moods';
import { OpenLoading } from '../open/OpenLoading';
import type { Say } from '../open/OpenSay';
import { OpenTitle } from '../open/OpenTitle';
import { setStartDraft, useStartDraft } from './draft';
import { failLine } from './errors';
import { flagOf } from './flagOf';
import { StartFrame } from './StartFrame';
import { TimeCards } from './TimeCards';
import { usePublicPlan } from './usePublicPlan';

/** When she finishes at this time, in the server's words; or what is on the way. */
const finishSay = (p: PublicPathPreview, quiet: boolean): Say => (p.finish ? { line: p.finish.line, warn: p.finish.after, quiet } : { line: p.live.line, quiet });

/**
 * Spine step 4 (ADR-0042 point 3): time on a usual day. Each of the four shows where it finishes, all from the server,
 * and Rx says the chosen one in full. Every tap asks again; the last answer stays, quieter, until the new one is here.
 */
export function TimeScreen() {
  const draft = useStartDraft();
  const plan = usePublicPlan(draft);
  if (!draft.segment) return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/start/exam'));
  const failed = plan.state === 'error';
  const p = plan.state === 'ready' ? plan.plan : plan.last;
  const stale = plan.state !== 'ready' || plan.stale;
  const say = failed ? { line: failLine(plan.message) } : p ? finishSay(p, stale) : null;
  const footer = failed ? <Button label="Try again" onPress={plan.retry} /> : <Button label="See my plan" disabled={!p} onPress={() => router.navigate('/start/plan')} />;
  return (
    <StartFrame mood={MOOD.time(draft.minutes, failed)} say={say} flag={flagOf(p, stale)} step={3} onBack={back} footer={footer}>
      <OpenTitle lede="Pick what you can keep up. Change it any day.">Time on a usual day</OpenTitle>
      {p ? (
        <TimeCards options={p.options.dailyMinutes} value={draft.minutes} finishes={failed ? [] : p.finishes} stale={stale} onChange={(minutes) => setStartDraft({ minutes })} />
      ) : failed ? null : (
        <OpenLoading />
      )}
    </StartFrame>
  );
}
