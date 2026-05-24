import type { ReactNode } from 'react';

export const metadata = {
  title: 'arcis-example-nextjs',
  description: 'Minimal Next.js + Arcis demo',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{
          fontFamily: 'system-ui, sans-serif',
          maxWidth: 720,
          margin: '0 auto',
          padding: '2rem 1rem',
          lineHeight: 1.5,
        }}
      >
        {children}
      </body>
    </html>
  );
}
