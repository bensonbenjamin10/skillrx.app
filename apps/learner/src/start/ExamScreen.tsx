import { indiaToday, latestExamDate } from '@skillrx/contracts';
import { BONES, Button, Skeleton } from '@skillrx/ui';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { MOOD } from '../open/moods';
import { OpenTitle } from '../open/OpenTitle';
import { ExamChips } from '../pickers/ExamChips';
import { ExamPicker } from '../pickers/ExamPicker';
import { MonthRail } from '../pickers/MonthRail';
import { PickLabel } from '../pickers/PickLabel';
import { usualLabel } from '../pickers/shelves';
import { SpecialtyField } from '../pickers/SpecialtyField';
import { SpecialtyPicker } from '../pickers/SpecialtyPicker';
import { YearStones } from '../pickers/YearStones';
import { setStartDraft, useStartDraft } from './draft';
import { failLine } from './errors';
import { daysLine, flagOf } from './flagOf';
import { PlanProblem } from './PlanProblem';
import { StartFrame } from './StartFrame';
import { usePublicPlan } from './usePublicPlan';
import { usualDate } from './usualDate';

/**
 * Spine step 3 (ADR-0042): her exam, and for a resident or a practising doctor the specialty (never chosen for her) and
 * the year; then the exam's month, the usual one named. Long choices open their full list in the same panel.
 */
export function ExamScreen() {
  const draft = useStartDraft();
  const plan = usePublicPlan(draft);
  const [list, setList] = useState<'specialty' | 'exam' | null>(null);
  if (!draft.segment) return <Redirect href="/" />;
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const p = plan.state === 'ready' ? plan.plan : plan.last;
  const segment = p?.options.segments.find((s) => s.id === draft.segment);
  // Another stage's plan can still be on screen for the moment its own takes to come: its exams are not hers.
  const ready = p && segment && p.chosen.segment === draft.segment ? p : null;
  const needsSpecialty = !!segment?.hasSpecialty && !draft.specialtyId;
  const footer = <Button label="Continue" disabled={!ready || needsSpecialty || plan.state === 'error'} onPress={() => router.navigate('/start/time')} />;
  const problem = plan.state === 'error' ? <PlanProblem message={plan.message} onRetry={plan.retry} /> : null;
  const say = plan.state === 'error' ? { line: failLine(plan.message) } : daysLine(ready);
  const frame = { mood: MOOD.exam, say, step: 2, onBack: back, footer };
  if (!ready || !segment)
    return (
      <StartFrame {...frame}>
        <OpenTitle>Your exam</OpenTitle>
        {problem ?? <Skeleton bones={BONES.form} label="Loading" />}
      </StartFrame>
    );

  const { options, chosen } = ready;
  const exams = segment.examIds.flatMap((id) => options.exams.find((e) => e.id === id) ?? []);
  const exam = exams.find((e) => e.id === chosen.examId);
  const usual = usualDate(ready, draft, plan.state !== 'ready' || plan.stale);
  const today = indiaToday(new Date());
  const close = () => setList(null);
  const pickExam = (id: string) => {
    if (id !== draft.examId) setStartDraft({ examId: id, date: null });
    close();
  };
  const over =
    list === 'specialty' ? (
      <SpecialtyPicker all={options.specialties} value={draft.specialtyId} onClose={close} onPick={(id) => { setStartDraft({ specialtyId: id }); close(); }} />
    ) : list === 'exam' ? (
      <ExamPicker exams={exams} value={chosen.examId} onClose={close} onPick={pickExam} />
    ) : undefined;
  return (
    <StartFrame {...frame} flag={flagOf(ready)} over={over}>
      <OpenTitle>Your exam</OpenTitle>
      <PickLabel>Which exam</PickLabel>
      <ExamChips exams={exams} value={draft.examId ?? chosen.examId} onPick={pickExam} onAll={() => setList('exam')} />
      {segment.hasSpecialty ? (
        <>
          <PickLabel>Specialty</PickLabel>
          <SpecialtyField value={options.specialties.find((s) => s.id === draft.specialtyId) ?? null} count={options.specialties.length} onOpen={() => setList('specialty')} />
        </>
      ) : null}
      {segment.hasResidencyYear ? (
        <>
          <PickLabel>Year of residency</PickLabel>
          <YearStones value={draft.residencyYear ?? chosen.residencyYear} onChange={(y) => setStartDraft({ residencyYear: y, date: null })} />
        </>
      ) : null}
      <MonthRail
        value={draft.date ?? chosen.targetDate}
        min={today}
        max={latestExamDate(today)}
        usual={usual ? { date: usual, label: usualLabel(exam) } : null}
        onChange={(date) => setStartDraft({ date })}
      />
      {problem}
    </StartFrame>
  );
}
