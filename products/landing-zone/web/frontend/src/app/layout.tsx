import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import { MockProvider } from './mock-provider';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'OrbitCloud Landing Zone',
  description: 'Multi-cloud landing zone management platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <MockProvider>
          <Providers>{children}</Providers>
        </MockProvider>
      </body>
    </html>
  );
}

