import { Button, FieldError } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { MOOD } from '../open/moods';
import { OpenFrame } from '../open/OpenFrame';
import { OpenLoading } from '../open/OpenLoading';
import { OpenTitle } from '../open/OpenTitle';
import { StateView } from '../onboarding/StateView';
import { CallBackTimes } from './CallBackTimes';
import { NotificationsOff } from './NotificationsOff';
import { DEFAULT_TIME, winLine } from './reminder';
import { ReminderChannels } from './ReminderChannels';
import { useExamFlag } from './useExamFlag';
import { useFirstWin } from './useFirstWin';
import { WinStats } from './WinStats';

const toToday = () => router.replace('/today');

/**
 * Spine step 9 (the Open notes boards, "First note done"): what the doctor did in their first note, and when Rx should
 * call them back. The sky is that hour's. Notifications are asked for only after this, and only if they chose them.
 */
export function FirstWinScreen({ slug }: { slug: string }) {
  const { load, saving, save, retry, pushSupported, openSettings } = useFirstWin(slug);
  const [time, setTime] = useState(DEFAULT_TIME);
  const [whatsapp, setWhatsapp] = useState(false);
  const [pushOn, setPushOn] = useState(pushSupported);
  const flag = useExamFlag();
  const mood = MOOD.callBack(time);

  if (load.state === 'notFinished') return <Redirect href="/today" />;
  if (load.state === 'loading') return <OpenFrame mood={mood} flag={flag}><OpenLoading /></OpenFrame>;
  if (load.state === 'failed')
    return (
      <OpenFrame mood={mood} flag={flag} footer={<Button label="Go to my path" variant="link" onPress={toToday} />}>
        <StateView error={load.message} onRetry={retry} />
      </OpenFrame>
    );

  const busy = saving.state === 'saving';
  const off = saving.state === 'notificationsOff';
  const onSet = () => void save(time, { push: pushOn, whatsapp }).then((go) => go && toToday());
  const footer = off ? null : (
    <>
      {saving.state === 'failed' ? <FieldError message={saving.message} /> : null}
      <Button label={busy ? 'Saving…' : 'Set reminder'} onPress={onSet} busy={busy} />
      <Button label="Not now" variant="link" onPress={toToday} disabled={busy} />
    </>
  );
  return (
    <OpenFrame mood={mood} say={winLine(load.name)} flag={flag} footer={footer}>
      <WinStats summary={load.summary} cards={load.cards} />
      {off ? (
        <NotificationsOff onSettings={openSettings} onContinue={toToday} />
      ) : (
        <>
          <OpenTitle>When should I call you back?</OpenTitle>
          <CallBackTimes time={time} onTime={setTime} />
          <ReminderChannels whatsapp={whatsapp} onWhatsapp={() => setWhatsapp((w) => !w)} pushOn={pushOn} onPush={() => setPushOn((p) => !p)} pushSupported={pushSupported} />
        </>
      )}
    </OpenFrame>
  );
}
