import { SUPPORT_EMAIL } from '@skillrx/contracts';

/** The data-rights line the banner and the panel share (correction of 14 Dec 2026, canvas version 1797189715-a151). */
export function ConsentRights({ privacy }: { privacy: string }) {
  return (
    <>
      For your data rights, write to {SUPPORT_EMAIL}; complaints go to our Grievance Officer, named in{' '}
      <a href={privacy}>Privacy</a>.
    </>
  );
}
