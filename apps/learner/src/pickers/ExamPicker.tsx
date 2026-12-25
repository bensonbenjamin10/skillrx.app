import { useState } from 'react';
import { PickerPanel } from './PickerPanel';
import { PickRows } from './PickRows';
import { examGroups, EXAM_CHIPS, type PickExam } from './shelves';

/** Every exam a stage can aim for, by the country it leads to, each with when it is held. */
export function ExamPicker({ exams, value, onPick, onClose }: { exams: readonly PickExam[]; value: string | null; onPick: (id: string) => void; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const groups = examGroups(exams, query).map((g) => ({ title: g.title, items: g.items.map((e) => ({ id: e.id, name: e.name, meta: e.when })) }));
  return (
    <PickerPanel title="Which exam" onClose={onClose} find={exams.length > EXAM_CHIPS ? { hint: 'Search exams or a country', value: query, onChange: setQuery } : undefined}>
      <PickRows label="Which exam" groups={groups} value={value} onPick={onPick} none={{ title: `No exam called “${query.trim()}”.`, body: 'Try a shorter word, or a country.' }} />
    </PickerPanel>
  );
}
