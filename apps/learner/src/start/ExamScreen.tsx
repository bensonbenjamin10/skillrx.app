import { formatMonthYear, indiaToday, latestExamDate, type DailyMinutes } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { BONES, Button, Skeleton } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChoiceCard } from '../onboarding/ChoiceCard';
import { DateStepper } from '../onboarding/DateStepper';
import { MinuteChips } from '../onboarding/MinuteChips';
import { YearPicker } from '../onboarding/YearPicker';
import { AnswerRows, type AnswerRow } from './AnswerRows';
import { useSession } from '../session/context';
import { isSavingStart, setStartDraft, useStartDraft } from './draft';
import { FinishStrip } from './FinishStrip';
import { PlanAside } from './PlanAside';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { usePublicPlan } from './usePublicPlan';

type Open = 'specialty' | 'year' | 'date' | null;
const ORDINAL = ['', '1st', '2nd', '3rd'];

/**
 * Spine steps 3 and 4 (boards OP2, OP3, OP9, OP13): her exam, specialty, year, the exam's usual month (changeable) and
 * minutes a day. Only the finish line shows here; the whole plan waits for step 3. Every answer re-asks the server.
 */
export function ExamScreen() {
  const draft = useStartDraft();
  const plan = usePublicPlan(draft);
  const [open, setOpen] = useState<Open>(null);
  const { status } = useSession();
  // Signed in, her answers can only be changed while they are still owed (the save after the code failed).
  if (!draft.segment || (status === 'signedIn' && !isSavingStart())) return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const p = plan.state === 'ready' ? plan.plan : plan.last;
  const stale = plan.state !== 'ready' || plan.stale;
  const aside = <PlanAside step={2} plan={p} stale={stale} />;
  const footer = <Button label="See my plan" disabled={!p || plan.state === 'error'} onPress={() => router.navigate('/start/plan')} />;
  if (!p)
    return (
      <StartFrame step={2} onBack={back} aside={aside} footer={footer}>
        <Text accessibilityRole="header" style={styles.title}>Your exam</Text>
        {plan.state === 'error' ? <PlanProblem message={plan.message} onRetry={plan.retry} /> : <Skeleton bones={BONES.form} label="Loading" />}
      </StartFrame>
    );

  const { options, chosen } = p;
  const segment = options.segments.find((s) => s.id === draft.segment)!;
  const exam = options.exams.find((e) => e.id === chosen.examId);
  const specialty = options.specialties.find((s) => s.id === chosen.specialtyId);
  const toggle = (o: Exclude<Open, null>) => setOpen((now) => (now === o ? null : o));
  const rows: AnswerRow[] = [];
  if (segment.hasSpecialty && specialty)
    rows.push({ key: 'specialty', label: 'Specialty', value: draft.segment === 'resident' ? `${specialty.degree} ${specialty.name}` : specialty.name, open: open === 'specialty', onChange: () => toggle('specialty') });
  if (segment.hasResidencyYear && chosen.residencyYear)
    rows.push({ key: 'year', label: 'Year', value: `${ORDINAL[chosen.residencyYear]} year`, open: open === 'year', onChange: () => toggle('year') });
  rows.push({ key: 'date', label: 'Exam date', value: `${formatMonthYear(chosen.targetDate)} · ${draft.date ? 'you changed it' : (exam?.when ?? '')}`, open: open === 'date', onChange: () => toggle('date') });
  const today = indiaToday(new Date());
  const minutes = (m: number) => setStartDraft({ minutes: m as DailyMinutes });

  return (
    <StartFrame step={2} onBack={back} aside={aside} footer={footer}>
      <Text accessibilityRole="header" style={styles.title}>Your exam</Text>
      <Text style={styles.label}>Which exam</Text>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Which exam">
        {segment.examIds.map((id) => (
          <Button key={id} variant="chip" accessibilityRole="radio" selected={chosen.examId === id} label={options.exams.find((e) => e.id === id)?.name ?? id} onPress={() => setStartDraft({ examId: id, date: null })} />
        ))}
      </View>
      <AnswerRows rows={rows} />
      {open === 'specialty' ? (
        <View style={styles.panel}>
          {options.specialties.map((s) => (
            <ChoiceCard key={s.id} title={draft.segment === 'resident' ? `${s.degree} ${s.name}` : s.name} selected={chosen.specialtyId === s.id} onPress={() => setStartDraft({ specialtyId: s.id })} />
          ))}
        </View>
      ) : null}
      {open === 'year' ? <View style={styles.panel}><YearPicker value={chosen.residencyYear} onChange={(y) => setStartDraft({ residencyYear: y, date: null })} /></View> : null}
      {open === 'date' ? (
        <View style={styles.panel}>
          <DateStepper value={chosen.targetDate} min={today} max={latestExamDate(today)} onChange={(iso) => setStartDraft({ date: iso })} />
        </View>
      ) : null}
      <Text style={styles.label}>Time on a usual day</Text>
      <MinuteChips options={options.dailyMinutes} value={draft.minutes} onChange={minutes} />
      {p.finish ? <View style={styles.finish}><FinishStrip finish={p.finish} stale={stale} onUseMinutes={minutes} /></View> : null}
      {plan.state === 'error' ? <View style={styles.finish}><PlanProblem message={plan.message} onRetry={plan.retry} /></View> : null}
    </StartFrame>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: space.xxl, marginBottom: space.lg, fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  label: { marginTop: space.lg, marginBottom: space.sm, fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  panel: { marginTop: space.md, gap: space.sm },
  finish: { marginTop: space.lg },
});
