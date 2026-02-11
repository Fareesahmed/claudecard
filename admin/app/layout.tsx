import type { Metadata } from 'next';
import '../src/index.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'Loyalty Card Admin',
  description: 'Admin dashboard for loyalty card management',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
