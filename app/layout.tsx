import { Analytics } from '@vercel/analytics/next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const SITE_URL = 'https://novus-astranova.vercel.app'
const SITE_TITLE = 'AstraNOVA — Explore the Universe'
const SITE_DESCRIPTION = 'A companion space for ideas in orbit. Created & Engineered by Ankush Pal.'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: 'AstraNOVA',
  creator: 'Ankush Pal',
  authors: [{ name: 'Ankush Pal' }],
  keywords: ['AstraNOVA', 'astronomy', 'black hole simulator', 'Space Gallery', 'NASA missions', 'Cosmos Sounds', 'solar system'],
  openGraph: {
    type: 'website',
    siteName: 'AstraNOVA',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
    shortcut: '/favicon.ico',
  },
  manifest: '/site.webmanifest',
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0b111b',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${geist.variable} ${geistMono.variable}`}>
        <noscript>
          <div className="fixed inset-0 z-[10001] grid place-items-center bg-slate-950 px-6 font-mono text-slate-200">
            <div className="w-full max-w-md rounded-2xl border border-cyan-400/30 bg-slate-900/80 p-8 text-center shadow-[0_0_60px_rgba(6,182,212,0.18)]">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-cyan-300">AstraNOVA</p>
              <h2 className="mt-3 text-lg font-bold text-slate-100">Enable JavaScript to launch</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                AstraNOVA runs an interactive 3D workspace. Turn on JavaScript in your browser and reload this page to start exploring.
              </p>
            </div>
          </div>
        </noscript>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
