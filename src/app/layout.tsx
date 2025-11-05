import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Movie Guessing Game',
  description: 'Multiplayer movie guessing game',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}