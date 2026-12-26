import { LIBRARY_OWN_SUBJECT, type KeptResponse, type NotificationSettings, type PathPlan, type Today } from '@skillrx/contracts';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';
import { useSession } from '../../session/context';
import { useTabLoad } from '../../states/useTabLoad';
import { keepAdMeasurement } from '../ad/lastRead';
import { withClosed } from '../../pickers/stages';
import { roleLine } from './model';

export interface MeData {
  name: string | null;
  /** "First-year resident, MD General Medicine". */
  role: string | null;
  admin: boolean;
  /** Onboarding is finished: a null plan then means the goal needs a change. */
  finished: boolean;
  plan: PathPlan | null;
  today: Today | null;
  /** Each null when it could not be read: the page stands without it. */
  kept: KeptResponse | null;
  cardsDue: number | null;
  notices: NotificationSettings | null;
  /** The Library's number for a part, by its name in the book. */
  partAt: ReadonlyMap<string, number>;
}

const orNull = <T>(p: Promise<T>): Promise<T | null> => p.catch(() => null);

/**
 * Me's page (ADR-0042 point 6): the plan and who she is must load; what she kept, the cards due, the reminder and the
 * Library's part numbers may fail alone. How it loads, keeps the last page and reloads: `useTabLoad`.
 */
export function useMe() {
  const { doctor } = useSession();
  const page = useTabLoad<MeData>('me', async (client) => {
    const [me, { profile }, { plan }, { today }, options, kept, cards, notices, home] = await Promise.all([
      client.identity.me(),
      client.path.getProfile(),
      client.path.plan(),
      client.path.today(),
      orNull(client.publicSite.pathPreview()),
      orNull(client.kept.kept()),
      orNull(client.recall.cardCount()),
      orNull(client.engagement.notifications()),
      orNull(client.path.libraryHome({ subject: LIBRARY_OWN_SUBJECT })),
    ]);
    if (doctor) keepAdMeasurement(doctor.id, me.adMeasurement ?? null);
    return {
      name: me.displayName,
      role: options && profile ? roleLine(withClosed(options.options), profile) : null,
      admin: me.role === 'admin',
      finished: !!profile?.completedAt,
      plan,
      today,
      kept,
      cardsDue: cards?.dueToday ?? null,
      notices,
      partAt: new Map((home?.home?.parts ?? []).flatMap((p) => (p.title ? [[p.title, p.number] as const] : []))),
    };
  });
  // Back from the store's own page (a plan cancelled there) or from the phone's settings: things may have moved.
  const { reload } = page;
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let away = false;
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'background') away = true;
      else if (s === 'active' && away) {
        away = false;
        reload();
      }
    });
    return () => sub.remove();
  }, [reload]);
  return page;
}
