import type { Metadata } from 'next';
import { Cinzel, JetBrains_Mono, Manrope } from 'next/font/google';
import { FirebaseProvider } from '@/components/providers/FirebaseProvider';
import './globals.css';

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LoreBox — Canon Anime RPG & Living Lorebook Studio',
  description:
    'Enter canon anime worlds with 180+ authentic NPCs, official character portraits, dynamic full-season Lorebook retrieval, branching timelines, and Obsidian & Gold storytelling.',
  openGraph: {
    title: 'LoreBox — Canon Anime RPG & Living Lorebook Studio',
    description:
      'Interactive canon anime RPG platform with 180+ characters, dynamic Lorebook intelligence, and branching chronicles.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${cinzel.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#060608] font-sans text-[#f7f4ec] antialiased selection:bg-[#d4af37]/30 selection:text-[#f7f4ec]">
        <FirebaseProvider>{children}</FirebaseProvider>
      </body>
    </html>
  );
}
