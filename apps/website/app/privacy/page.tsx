import { legalMetadata, legalPage } from '../../src/legal/route';
import { LEGAL_PAGES } from '../../src/legal/source';

export const dynamic = 'force-dynamic';

const { path, file } = LEGAL_PAGES.privacy;
export const generateMetadata = () => legalMetadata(path, file);
export default function Page() {
  return legalPage(path, file);
}
