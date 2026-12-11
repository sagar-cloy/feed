import type { Metadata } from 'next';
import { DM_Sans, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Feedback Summarizer — AI-Powered Feedback Intelligence System',
  description:
    'Analyze customer feedback responses with Google Gemini to extract sentiment distributions, common themes, strengths, weaknesses, and actionable recommendations.',
  openGraph: {
    title: 'Feedback Summarizer — AI-Powered Feedback Intelligence System',
    description:
      'Analyze customer feedback responses with Google Gemini to extract sentiment distributions, common themes, strengths, weaknesses, and actionable recommendations.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Feedback Summarizer — AI-Powered Feedback Intelligence System',
    description:
      'Analyze customer feedback responses with Google Gemini to extract sentiment distributions, common themes, strengths, weaknesses, and actionable recommendations.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
