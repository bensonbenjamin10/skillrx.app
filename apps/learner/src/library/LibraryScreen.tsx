import { useLibraryLayout } from '@skillrx/ui';
import { Redirect } from 'expo-router';
import { LibraryPanes } from './LibraryPanes';
import { LibraryPhone } from './LibraryPhone';
import { useHomePage } from './useHomePage';

/** The Library tab (ADR-0035): one pane that scrolls on a phone, two or three that fill a tablet or a browser window. */
export function LibraryScreen() {
  return useLibraryLayout().panes === 1 ? <Phone /> : <LibraryPanes />;
}

function Phone() {
  const page = useHomePage();
  // Onboarding is not finished: Today decides where the doctor goes.
  return page.unset ? <Redirect href="/today" /> : <LibraryPhone page={page} />;
}
