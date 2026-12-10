import type { ReactNode } from 'react';

export const metadata = { title: 'SkillRx console' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'Inter, system-ui, sans-serif', background: '#F6F7F9', color: '#0F1B2D' }}>
        {children}
      </body>
    </html>
  );
}
