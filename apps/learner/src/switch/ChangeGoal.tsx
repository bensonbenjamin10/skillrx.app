import { formatMonthYear, indiaToday, latestExamDate, type SwitchBody } from '@skillrx/contracts';
import { color, font, type } from '@skillrx/tokens';
import { Button, useOpenLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { OpenLoading } from '../open/OpenLoading';
import { OpenFrame } from '../open/OpenFrame';
import type { Say } from '../open/OpenSay';
import { StageCards } from '../open/StageCards';
import { ExamChips } from '../pickers/ExamChips';
import { ExamPicker } from '../pickers/ExamPicker';
import { MonthRail } from '../pickers/MonthRail';
import { PickLabel } from '../pickers/PickLabel';
import { usualLabel } from '../pickers/shelves';
import { SpecialtyField } from '../pickers/SpecialtyField';
import { SpecialtyPicker } from '../pickers/SpecialtyPicker';
import { YearStones } from '../pickers/YearStones';
import { GoalDiff } from './GoalDiff';
import { MinuteRow } from './MinuteRow';
import { earlierLine, NEEDS, shownGoal, stillNeeds, withDate, withExam, withMinutes, withSpecialty, withStage, withYear } from './model';
import { useSwitch } from './useSwitch';
import { useUsual } from './useUsual';

/** The full list open in place of the choices, if one is. */
export type GoalList = 'specialty' | 'exam' | null;

interface Props {
  initial?: SwitchBody;
  list: GoalList;
  onList: (l: GoalList) => void;
  /** While the change is being saved, the screen is not left. */
  onSaving: (on: boolean) => void;
  onClose: () => void;
  onSwitched: () => void;
}

const ASK: Say = { line: 'What are you aiming for now?' };
const NEW: Say = { line: 'New goal. Your finished notes come with you.' };
const NEW_TIME: Say = { line: 'New daily time. Your finished notes stay.' };
/** Leaving a stage that has closed (ADR-0050): said before she saves. */
const ONE_WAY = (stage: string): Say => ({ line: `New goal. Your finished notes come with you. ${stage} is closed for now, so you can’t switch back yet.` });
const NO_STAGE: Say = { line: 'Your last goal isn’t offered any more. Where do you stand now?' };

/**
 * The goal's choices on one panel. Every pick is previewed by the server and nothing is saved until "Re-plan my path";
 * ← leaves the goal, Today and the history as they were. Reading, cards and answers are never touched.
 */
export function ChangeGoal({ initial, list, onList, onSaving, onClose, onSwitched }: Props) {
  const s = useSwitch(true, initial);
  const { patch: p, preview } = s;
  const usualOf = useUsual(s.load.state === 'ready' ? s.load.data.saved : null, p, preview);
  const { short } = useOpenLayout();
  const head = { held: true, title: 'Change my goal', onBack: onClose, backDisabled: s.saving };
  if (s.load.state !== 'ready') {
    const failed = s.load.state === 'error' ? s.load.message : null;
    return (
      <OpenFrame {...head} mood={{ dawn: 0.2, pace: failed ? 0 : 1 }} say={failed ? { line: failed, warn: true } : ASK} footer={failed ? <Button label="Try again" onPress={s.retry} /> : undefined}>
        {failed ? null : <OpenLoading label="Loading your goal" />}
      </OpenFrame>
    );
  }

  const { options, names, closed, saved, finishBy, earlier } = s.load.data;
  const shown = shownGoal(p, preview, s.lastGood?.profile ?? null, saved);
  const needs = stillNeeds(options.segments, p);
  const segment = options.segments.find((x) => x.id === (p.segment ?? saved.segment));
  const exams = (segment?.examIds ?? []).flatMap((id) => options.exams.find((e) => e.id === id) ?? []);
  const examId = p.examId ?? (needs ? null : shown.examId);
  const exam = exams.find((e) => e.id === examId);
  const specialtyId = 'specialtyId' in p ? (p.specialtyId ?? null) : p.segment ? null : saved.specialtyId;
  const year = 'residencyYear' in p ? (p.residencyYear ?? null) : saved.residencyYear;
  const date = p.targetDate ?? (needs ? null : shown.targetDate);
  const usual = segment ? usualOf(segment.id, examId, year) : null;
  const today = indiaToday(new Date());

  const changed = preview.state === 'ready' && preview.data.changed;
  const minutesOnly = preview.state === 'ready' && !preview.data.restarts;
  // While the server works on the next change its last answer stays up, quieter; undoing everything takes it away.
  const diff = changed ? preview.data : preview.state === 'loading' && s.lastGood?.changed ? s.lastGood : null;
  const leaves = closed && p.segment && p.segment !== saved.segment ? options.segments.find((x) => x.id === saved.segment)?.title : undefined;
  const refused = s.saveError ?? (preview.state === 'error' ? preview.message : null);
  const say: Say = refused ? { line: refused, warn: true } : needs ? { line: NEEDS[needs] } : diff ? (!diff.restarts ? NEW_TIME : leaves ? ONE_WAY(leaves) : NEW) : segment ? ASK : NO_STAGE;
  const flag = exam && date ? { exam: exam.name, month: formatMonthYear(date) } : null;

  const replan = async () => {
    onSaving(true);
    const saved = await s.confirm();
    onSaving(false);
    if (saved) {
      onClose();
      onSwitched();
    }
  };
  const close = () => onList(null);
  const over =
    list === 'specialty' ? (
      <SpecialtyPicker all={options.specialties} value={specialtyId} onClose={close} onPick={(id) => { s.change(withSpecialty(p, id)); close(); }} />
    ) : list === 'exam' ? (
      <ExamPicker exams={exams} value={examId} onClose={close} onPick={(id) => { s.change(withExam(p, id)); close(); }} />
    ) : undefined;
  // On a phone on its side it would leave the choices no room: there it follows them.
  const summary = diff ? <GoalDiff saved={saved} finishBy={finishBy} change={diff} stale={!changed} /> : null;
  const footer = (
    <>
      {short ? null : summary}
      {refused ? <Text accessibilityRole="alert" style={styles.error}>{refused}</Text> : null}
      {preview.state === 'error' ? (
        <Button label="Try again" onPress={s.retry} />
      ) : (
        <Button label={s.saving ? 'Saving…' : minutesOnly && changed ? 'Save my daily time' : 'Re-plan my path'} onPress={() => void replan()} busy={s.saving} disabled={!changed} />
      )}
    </>
  );
  return (
    <OpenFrame {...head} mood={{ dawn: diff ? 0.6 : 0.2, pace: 1 }} say={say} flag={flag} footer={footer} over={over}>
      <StageCards tiles segments={options.segments} value={segment?.id ?? null} onChange={(id) => s.change(withStage(p, saved, options.segments.find((x) => x.id === id)!))} />
      {segment ? (
        <>
          <PickLabel>Which exam</PickLabel>
          <ExamChips exams={exams} value={examId} onPick={(id) => s.change(withExam(p, id))} onAll={() => onList('exam')} />
        </>
      ) : null}
      {segment?.hasSpecialty ? (
        <>
          <PickLabel>Specialty</PickLabel>
          <SpecialtyField value={options.specialties.find((x) => x.id === specialtyId) ?? null} count={options.specialties.length} onOpen={() => onList('specialty')} />
        </>
      ) : null}
      {segment?.hasResidencyYear ? (
        <>
          <PickLabel>Year of residency</PickLabel>
          <YearStones value={year} onChange={(y) => s.change(withYear(p, y))} />
        </>
      ) : null}
      {segment && date ? <MonthRail value={date} min={today} max={latestExamDate(today)} usual={usual ? { date: usual, label: usualLabel(exam) } : null} onChange={(d) => s.change(withDate(p, d))} /> : null}
      <PickLabel>Time on a usual day</PickLabel>
      <MinuteRow options={options.dailyMinutes} value={p.dailyMinutes ?? saved.dailyMinutes} onChange={(m) => s.change(withMinutes(p, m))} />
      {short && summary ? <View style={styles.inline}>{summary}</View> : null}
      {earlier ? <Text style={styles.earlier}>{earlierLine(names, earlier)}</Text> : null}
    </OpenFrame>
  );
}

const styles = StyleSheet.create({
  inline: { marginTop: 14 },
  earlier: { marginTop: 14, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  error: { marginBottom: 6, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.danger },
});
