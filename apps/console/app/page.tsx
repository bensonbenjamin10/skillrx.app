import { ApiStatus } from './ApiStatus';

/** Console shell (LEDGER R0-007). Sign-in and content review arrive with their spine items. */
export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: '0 auto', padding: '48px 24px' }}>
      <h1 style={{ fontFamily: 'Space Grotesk, Inter, sans-serif', fontWeight: 600, fontSize: 28 }}>SkillRx console</h1>
      <ApiStatus />
    </main>
  );
}
