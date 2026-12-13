import { notFound } from 'next/navigation';
import { legalMetadata, legalPage } from '../../../src/legal/route';
import { LEGAL_PAGES, TERMS_VERSION } from '../../../src/legal/source';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ version: string }> };

/** Every version of the terms keeps its own address: doctors accepted that version at that address. */
export async function generateMetadata({ params }: Props) {
  const { version } = await params;
  if (!TERMS_VERSION.test(version)) return {};
  const { path, file } = LEGAL_PAGES.terms(version);
  return legalMetadata(path, file);
}

export default async function Page({ params }: Props) {
  const { version } = await params;
  if (!TERMS_VERSION.test(version)) notFound();
  const { path, file } = LEGAL_PAGES.terms(version);
  return legalPage(path, file);
}
