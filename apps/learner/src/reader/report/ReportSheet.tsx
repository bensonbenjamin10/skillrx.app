import { Sheet } from '@skillrx/ui';
import { useRef } from 'react';
import { Platform } from 'react-native';
import { focusNoteIfLost } from '../rx/domSelection';
import { useReaderTheme } from '../theme';
import { ReportForm } from './ReportForm';
import type { useReport } from './useReport';

/** The web: opened from Contents, whose row has gone too, so the keyboard goes to the note. A question's link takes it first (`ReportLink`). */
const AFTER_REPORT = Platform.OS === 'web' ? () => setTimeout(focusNoteIfLost, 500) : undefined;

/**
 * The report in a sheet of its own (boards ReportSection, UprightSection, SideReport, WebReport): from Contents, or from a
 * question's margin. From the explanation's sheet it is written in that sheet (`ExplanationSheet`), and this one stays shut.
 */
export function ReportSheet({ report, shut }: { report: ReturnType<typeof useReport>; shut: boolean }) {
  const t = useReaderTheme();
  const open = shut ? null : report.open;
  // It keeps what it shows while it goes.
  const last = useRef(open);
  if (open) last.current = open;
  const shown = open ?? last.current;
  return (
    <Sheet open={!!open} onClose={report.close} onDismiss={AFTER_REPORT} closeLabel="Close without sending" accessibilityLabel="Report an error" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
      {shown ? <ReportForm key={shown.id} report={shown} edit={report.edit} onSend={report.send} /> : null}
    </Sheet>
  );
}
