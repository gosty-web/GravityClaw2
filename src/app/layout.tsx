// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Frontend_Architecture §2
// Purpose: Root layout with font loading and metadata
// Date: 2026-02-24

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gravity Claw — AI Operating System',
  description:
    'Local-first, self-hosted AI agent framework with multi-agent orchestration, persistent memory, and browser/terminal automation.',
  icons: { icon: '/favicon.ico' },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
