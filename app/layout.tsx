import { Analytics } from '@vercel/analytics/next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  title: 'AstraNOVA — Explore the Universe',
  description: 'AstraNOVA is an interactive astronomy explorer featuring a black hole simulator, Cosmos Sounds, Space Gallery, missions, solar system data, and cosmic scale visualizations.',
  keywords: ['AstraNOVA', 'astronomy', 'black hole simulator', 'Space Gallery', 'NASA missions', 'Cosmos Sounds', 'solar system'],
  applicationName: 'AstraNOVA',
  generator: 'AstraNOVA',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0b111b',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className="bg-background"><body className={`${geist.variable} ${geistMono.variable}`}>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
