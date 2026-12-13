import { Button, ButtonRow } from '@skillrx/ui';

/** A question's two buttons at equal width (boards PlanAsk*): Cancel or Back, and Next or "See the change". */
export function QuestionFooter({ backLabel, nextLabel, canNext, onBack, onNext }: { backLabel: string; nextLabel: string; canNext: boolean; onBack: () => void; onNext: () => void }) {
  return (
    <ButtonRow>
      <Button variant="secondary" label={backLabel} onPress={onBack} />
      <Button label={nextLabel} disabled={!canNext} onPress={onNext} />
    </ButtonRow>
  );
}
