import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Distributed Judge',
  description: 'Real-time distributed coding platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
