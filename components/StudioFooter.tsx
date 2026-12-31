import { ArrowUpRight } from 'lucide-react'

export interface StudioProject {
  name: string
  tagline: string
  url: string
  logo?: string
}

export interface StudioFooterProps {
  className?: string
}

export const STUDIO_PROJECTS: readonly StudioProject[] = [
  {
    name: 'Verifi.ai',
    tagline: 'Autonomous Cyber-Defense',
    url: 'https://novus-verifi-ai.vercel.app',
  },
  {
    name: 'NEXUS',
    tagline: 'Fictional Cyber Simulation',
    url: 'https://novus-nexus1.vercel.app',
    logo: '/nexus-logo.png',
  },
]

export function StudioFooter({ className }: StudioFooterProps) {
  return (
    <footer
      aria-labelledby="studio-footer-heading"
      className={`relative z-20 overflow-hidden border-t border-cyan-400/15 bg-slate-950/95 font-mono text-slate-400 ${className ?? ''}`.trim()}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_50%_0%,rgba(6,182,212,0.12),transparent_70%)]"
      />

      <div className="relative mx-auto flex w-full max-w-7xl flex-col gap-8 px-6 py-10 md:flex-row md:items-end md:justify-between md:px-8">
        <div className="space-y-4">
          <h2
            id="studio-footer-heading"
            className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-300"
          >
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]"
            />
            More from the Studio
          </h2>

          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {STUDIO_PROJECTS.map((project: StudioProject) => (
              <li key={project.url}>
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 transition-colors hover:border-cyan-400/50 hover:bg-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {project.logo ? (
                      <img
                        src={project.logo}
                        alt=""
                        width={36}
                        height={36}
                        loading="lazy"
                        decoding="async"
                        className="h-9 w-9 shrink-0 rounded-lg border border-cyan-400/25 object-cover"
                      />
                    ) : null}
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-slate-100 transition-colors group-hover:text-cyan-300">
                        {project.name}
                      </span>
                      <span className="block text-[11px] leading-relaxed text-slate-500">
                        {project.tagline}
                      </span>
                    </span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-slate-600 transition-colors group-hover:text-cyan-300"
                  />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2 md:items-end md:text-right">
          <span className="text-[10px] uppercase tracking-[0.24em] text-slate-600">NOVUS Studio</span>
          <p className="text-xs text-slate-300">
            Created &amp; Engineered by <span className="font-semibold text-cyan-300">Ankush Pal</span>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default StudioFooter
