import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { UpdatePage } from '../../../src/components/updates/UpdatePage';
import { readConfig } from '../../../src/config';
import { apiSource } from '../../../src/data/api-source';
import { GONE } from '../../../src/data/source';
import { pageMetadata } from '../../../src/seo/metadata';
import { signedInHint } from '../../../src/session-hint';

export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ slug: string }>;
}

/** The update, or null when it cannot be read now (never "do not index": a short outage must not drop a live update). One that is not live is a page that does not exist. */
async function read({ params }: Props) {
  const { slug } = await params;
  const update = await apiSource(readConfig().apiUrl).update(slug);
  if (update === GONE) notFound();
  return { slug, update };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, update } = await read(props);
  const path = `/updates/${slug}`;
  if (!update) return pageMetadata({ title: 'Daily update: SkillRx', description: 'A daily update from SkillRx.', path });
  return pageMetadata({ title: `${update.title}: SkillRx`, description: update.summary, path });
}

export default async function Page(props: Props) {
  const { update } = await read(props);
  return <UpdatePage config={readConfig()} update={update} now={new Date()} signedIn={await signedInHint()} />;
}
