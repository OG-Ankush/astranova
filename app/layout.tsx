import { Analytics } from '@vercel/analytics/next'
import { Geist, Geist_Mono } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const SITE_URL = 'https://novus-astranova.vercel.app'
const SITE_NAME = 'AstraNOVA'
const SITE_TITLE = 'AstraNOVA — Interactive 3D Space & Astrophysics Explorer'
const SITE_DESCRIPTION =
  'Explore the solar system, simulate black holes, track lunar cycles, calculate planetary age/weight, and listen to real NASA space sonifications in an interactive 3D workspace.'
const OG_IMAGE = {
  url: '/og-image.png',
  width: 1200,
  height: 630,
  type: 'image/png',
  alt: SITE_TITLE,
}

const SIMULATORS = [
  {
    name: 'Solar System Explorer',
    detail: 'Explore the Sun, planets, and moons in an interactive 3D solar system.',
  },
  {
    name: 'Black Hole Simulator',
    detail: 'Simulate a black hole and watch its gravity bend light and warp spacetime.',
  },
  {
    name: 'Lunar Cycle',
    detail: 'Track the Moon’s current phase, illumination, and cycle progress in real time.',
  },
  {
    name: 'Planetary Calculators',
    detail: 'Calculate your age and weight on other planets and compare them with Earth.',
  },
  {
    name: 'NASA Audio',
    detail: 'Listen to real NASA sonifications that turn space data into sound.',
  },
]

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  creator: 'Ankush Pal',
  authors: [{ name: 'Ankush Pal' }],
  publisher: 'NOVUS Studio',
  category: 'science',
  keywords: [
    'AstraNOVA',
    'interactive 3D space explorer',
    'astrophysics simulator',
    'solar system explorer',
    'black hole simulator',
    'lunar cycle',
    'planetary age calculator',
    'planetary weight calculator',
    'NASA sonifications',
    'NASA audio',
  ],
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    url: '/',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      { url: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/favicon-48x48.png', type: 'image/png', sizes: '48x48' },
      { url: '/icon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/icon-512.png', type: 'image/png', sizes: '512x512' },
      { url: '/nexus-logo.png', type: 'image/png', sizes: '1024x1024', rel: 'alternate icon' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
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
          <main className="fixed inset-0 z-[10001] overflow-y-auto bg-background px-6 py-12 font-sans text-foreground">
            <div className="mx-auto w-full max-w-3xl">
              <header>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.28em] text-primary">
                  AstraNOVA
                </p>
                <h1 className="mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                  Interactive 3D Space &amp; Astrophysics Explorer
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty">
                  AstraNOVA is a browser-based space science workspace. Enable JavaScript in your
                  browser and reload this page to launch the interactive 3D experience.
                </p>
              </header>

              <section aria-labelledby="simulators-heading" className="mt-10">
                <h2
                  id="simulators-heading"
                  className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground"
                >
                  Simulators &amp; tools
                </h2>
                <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {SIMULATORS.map((simulator) => (
                    <li
                      key={simulator.name}
                      className="rounded-2xl border border-border bg-card p-5"
                    >
                      <h3 className="text-base font-semibold text-card-foreground">
                        {simulator.name}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        {simulator.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </main>
        </noscript>
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
