import { formatIndianMobile, type CodeChannel, type OnboardingStep } from '@skillrx/contracts';
import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Button, FieldError } from '@skillrx/ui';
import { type Href, Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSession } from '../../src/session/context';
import { CODE_LENGTH, CodeCells } from '../../src/sign-in/CodeCells';
import { CodeTools } from '../../src/sign-in/CodeTools';
import { codeProblemHelp, isCode, lockoutMessage, lockoutSeconds, signInError } from '../../src/sign-in/errors';
import { pendingSignIn, setPendingSignIn, takeAfterSignIn } from '../../src/sign-in/pending';
import { SignInFrame } from '../../src/sign-in/SignInFrame';
import { TermsNote } from '../../src/sign-in/TermsNote';
import { useCountdown } from '../../src/sign-in/useCountdown';
import { useTerms } from '../../src/sign-in/useTerms';
import { hrefFor } from '../../src/onboarding/resume';
import { primeOnboarding } from '../../src/onboarding/useOnboarding';
import { clearStartDraft, isSavingStart } from '../../src/start/draft';
import { finishStart } from '../../src/start/finishStart';
import { SavedPlanAside } from '../../src/start/SavedPlanAside';
import { holdFor } from '../../src/me/deletion/hold';
import { AdNotice } from '../../src/me/ad/AdNotice';
import { APP_VERSION } from '../../src/me/ad/appVersion';
import { atSignIn, clearSignInChoice } from '../../src/me/ad/signInChoice';
import { adToastAfterSignIn } from '../../src/me/ad/afterSignIn';

type Problem = { kind: 'invalid' | 'expired' | 'locked' | 'terms' | 'termsFailed' | 'sendRefused' | 'other'; message: string } | null;
const SENT_BY: Record<CodeChannel, string> = { whatsapp: 'on WhatsApp', sms: 'by SMS' };
const SLOW = 'Sending is slow right now. Your code may take a minute to arrive.';

/**
 * Leave sign-in for good: nothing behind Welcome, so Back never returns a signed-in doctor to these screens. A page
 * that sent the doctor here (the /connect-ai consent page) gets them back instead.
 */
function leaveSignIn(to: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(to);
}
/** The doctor's step, loaded into the onboarding cache; Welcome works it out instead if this is slow or fails. */
const PRIME_WAIT_MS = 3000;
async function stepHref(prime: Promise<OnboardingStep | null>): Promise<Href> {
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), PRIME_WAIT_MS));
  const step = await Promise.race([prime.catch(() => null), timeout]);
  return step ? hrefFor(step) : '/';
}
const changeNumber = () => (router.canGoBack() ? router.back() : router.replace('/sign-in'));

/** Spine step 2b: the code (boards "SignUp", "Sign in (web)", States). Checks itself once all six digits are in. */
export default function CodeEntry() {
  const start = useRef(pendingSignIn()).current;
  const opening = useRef(isSavingStart()).current;
  const { client, signedIn, status } = useSession();
  const { terms, reload } = useTerms();
  const [channel, setChannel] = useState<CodeChannel>(start?.channel ?? 'whatsapp');
  const [alternatives, setAlternatives] = useState<CodeChannel[]>(start?.alternatives ?? []);
  const [left, restart] = useCountdown(start?.resendAfterSeconds ?? 0);
  // Too many wrong codes: the server says when this device may try again; the boxes wait until then.
  const [lockLeft, restartLock] = useCountdown(0);
  const [code, setCode] = useState('');
  // What is in flight: checking the code, or sending a new one (on a named channel, or whichever the server picks).
  const [doing, setDoing] = useState<{ kind: 'verify' } | { kind: 'resend'; to: CodeChannel | null } | null>(null);
  const busy = doing !== null;
  const [focusKey, setFocusKey] = useState(0);
  const leaving = useRef(false);
  const inflight = useRef(false); // autofill and paste can fire twice before a render; check a code once
  const [problem, setProblem] = useState<Problem>(start?.delayed ? { kind: 'other', message: SLOW } : null);
  // The code is not checked while the ad measurement notice is open (spec rule 9): a sixth digit that arrives then by
  // paste or autofill waits for the notice to close.
  const [notice, setNotice] = useState(false);
  const waiting = useRef<string | null>(null);

  // Opened directly (a reload, a deep link) there is no number to check against: start sign-in again.
  if (!start) return <Redirect href={status === 'signedIn' ? '/' : '/sign-in'} />;
  // Signed in by this screen: it is already on its way to the doctor's step, so don't bounce through Welcome.
  if (status === 'signedIn' && !leaving.current) return <Redirect href="/" />;
  const phone = start.phone;
  const locked = problem?.kind === 'locked' && lockLeft > 0;

  const verify = async (digits: string, termsVersion = terms.version) => {
    if (inflight.current) return;
    inflight.current = true;
    setDoing({ kind: 'verify' });
    try {
      const ad = atSignIn(APP_VERSION);
      const session = await client.identity.verifySignIn({ phone, code: digits, termsVersion, adMeasurement: ad });
      leaving.current = true;
      await signedIn(session);
      setPendingSignIn(null);
      clearSignInChoice();
      // A page that sent the doctor here (the /connect-ai consent page) gets them back. Otherwise go straight to their
      // step with its data already loaded; if that load is slow or fails, Welcome works it out (with its own retry).
      const back = takeAfterSignIn();
      // The ad measurement toast is left for the first screen after this one, so it is settled before leaving.
      // A doctor who came through the opening (ADR-0034): her answers are saved now, and her first note opens.
      const [{ to: step, saved }] = await Promise.all([
        opening ? finishStart(client, session.doctor.id) : stepHref(primeOnboarding(client, session.doctor.id)).then((to) => ({ to, saved: false })),
        adToastAfterSignIn(client, session, ad.allowed),
      ]);
      // An open request to delete this account comes before anything else, even a page that sent the doctor here.
      leaveSignIn(holdFor(session.doctor.id) ? '/keep-account' : back ? (back as Href) : step);
      // Her answers are saved: dropped only now that the screens showing them are gone.
      if (saved) clearStartDraft();
    } catch (e) {
      leaving.current = false;
      const lock = lockoutSeconds(e);
      if (isCode(e, 'TERMS_OUTDATED')) await loadNewTerms();
      else if (lock) {
        restartLock(lock);
        setProblem({ kind: 'locked', message: '' });
        setCode('');
      } else if (isCode(e, 'CODE_EXPIRED')) {
        setProblem({ kind: 'expired', message: signInError(e) });
        setCode('');
      } else {
        setProblem({ kind: isCode(e, 'CODE_INVALID') ? 'invalid' : 'other', message: signInError(e) });
        setCode('');
        setFocusKey((k) => k + 1);
      }
    } finally {
      inflight.current = false;
      setDoing(null);
    }
  };

  // The server's terms moved on. Show the new ones and wait for a tap; never accept them for the doctor.
  const loadNewTerms = async () => {
    try {
      await reload();
      setProblem({ kind: 'terms', message: 'Our terms changed since this screen opened. Read them, then continue.' });
    } catch {
      setProblem({ kind: 'termsFailed', message: "We couldn’t load the updated terms. Check your connection and try again." });
    }
  };

  const onChange = (digits: string) => {
    if (locked) return;
    setCode(digits);
    if (problem?.kind === 'invalid' || problem?.kind === 'locked') setProblem(null);
    const waitingOnTerms = problem?.kind === 'terms' || problem?.kind === 'termsFailed';
    if (digits.length !== CODE_LENGTH || waitingOnTerms) return;
    if (notice) waiting.current = digits;
    else void verify(digits);
  };

  const resend = async (to?: CodeChannel) => {
    if (inflight.current) return;
    inflight.current = true;
    setDoing({ kind: 'resend', to: to ?? null });
    setProblem(null);
    setCode('');
    try {
      const r = await client.identity.startSignIn({ phone, channel: to });
      setChannel(r.channel);
      setAlternatives(r.alternatives);
      restart(r.resendAfterSeconds);
    } catch (e) {
      // A send the limits refused keeps the server's words, with one line on why (codeProblemHelp).
      setProblem({ kind: isCode(e, 'RATE_LIMITED') ? 'sendRefused' : 'other', message: isCode(e, 'CODE_DELAYED') ? SLOW : signInError(e) });
    } finally {
      inflight.current = false;
      setDoing(null);
      setFocusKey((k) => k + 1);
    }
  };

  const shown = formatIndianMobile(phone);
  const shownProblem = problem?.kind === 'locked' ? { ...problem, message: lockoutMessage(lockLeft) } : problem;
  const help = codeProblemHelp(shownProblem?.kind ?? '', left);
  return (
    <SignInFrame holdBack={busy} aside={opening ? <SavedPlanAside /> : undefined}>
      <Text accessibilityRole="header" style={styles.title}>Enter the code we sent {SENT_BY[channel]}</Text>
      {/* One code screen at every size: no sign-in sub-stepper beside the setup rail (round 3, A3-04). */}
      <View style={[styles.sentRow, styles.sent]}>
        <Text style={styles.lede}>Sent to {shown}.</Text>
        {/* A link at its line's size, at 600 (round 2, A06), with a 44-point target; muted while a call is out. */}
        <Pressable
          accessibilityRole="link"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          onPress={changeNumber}
          hitSlop={{ top: (touchTarget - type.label.line) / 2, bottom: (touchTarget - type.label.line) / 2, left: space.sm, right: space.sm }}
        >
          <Text style={[styles.lede, styles.inlineLink, busy ? styles.linkOff : null]}>Change number</Text>
        </Pressable>
      </View>
      <CodeCells value={code} onChange={onChange} disabled={busy || locked} focusKey={focusKey} />
      <Text style={styles.selfCheck}>It checks itself once all 6 digits are in.</Text>
      {shownProblem ? (
        <View style={styles.problem}>
          <FieldError message={shownProblem.message} tone={shownProblem.kind === 'other' || shownProblem.kind === 'sendRefused' || (shownProblem.kind === 'locked' && !locked) ? 'info' : 'error'} />
          {help.note ? <Text style={styles.helpText}>{help.note}</Text> : null}
          {help.sendNew ? (
            <Button label="Send a new code" variant={shownProblem.kind === 'invalid' ? 'secondary' : 'primary'} onPress={() => void resend()} disabled={busy} />
          ) : null}
          {shownProblem.kind === 'termsFailed' ? <Button label="Try again" onPress={() => void loadNewTerms()} /> : null}
          {shownProblem.kind === 'terms' ? (
            <Button label="Accept and continue" onPress={() => { setProblem(null); void verify(code, terms.version); }} disabled={busy || code.length !== CODE_LENGTH} />
          ) : null}
        </View>
      ) : null}
      {doing?.kind === 'verify' ? <Text style={styles.checking}>Checking…</Text> : null}
      <CodeTools
        channel={channel}
        secondsLeft={left}
        alternatives={alternatives}
        busy={busy}
        resending={doing?.kind === 'resend' ? (doing.to ?? 'again') : null}
        onPaste={onChange}
        onNoCode={() => setProblem({ kind: 'other', message: 'No 6-digit code on the clipboard. Copy it from the message, or type it.' })}
        onResend={(c) => void resend(c)}
      />
      <View style={styles.note}>
        <TermsNote termsUrl={terms.url} onNotice={() => setNotice(true)} disabled={doing?.kind === 'verify' || leaving.current} />
      </View>
      <AdNotice
        open={notice}
        onClose={() => {
          setNotice(false);
          const digits = waiting.current;
          waiting.current = null;
          if (digits) void verify(digits);
        }}
      />
    </SignInFrame>
  );
}

const styles = StyleSheet.create({
  sent: { marginTop: 6 },
  sentRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 4 },
  inlineLink: { fontFamily: font.uiSemibold, color: color.tealText },
  linkOff: { color: color.muted },
  selfCheck: { marginTop: space.sm, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink, marginTop: space.lg },
  lede: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  problem: { marginTop: space.md, gap: space.md },
  helpText: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  checking: { marginTop: space.md, fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  note: { marginTop: 14 },
});
