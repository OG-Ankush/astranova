'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import styles from './astrabootscreen.module.css'

type Message = readonly [title: string, subtitle: string]

type PaletteKey = 'neon' | 'cyan' | 'violet' | 'amber'

type Star = {
  x: number
  y: number
  z: number
  size: number
  phase: number
  twinkle: number
  tint: string
}

type DustParticle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  life: number
  maxLife: number
  color: string
}

type ShootingStar = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  length: number
}

type NebulaBlob = {
  x: number
  y: number
  r: number
  color: string
  alpha: number
  dx: number
  dy: number
  speed: number
  phase: number
}

const ADVANCED_TRANSMISSIONS: readonly Message[] = [
  ['SYNCHRONIZING QUANTUM RESONANCE', 'Aligning subatomic particles with dark matter density vectors.'],
  ['INITIALIZING NEBULAR ION DRIVE', 'Synthesizing plasma clouds to fuel deep-space transition.'],
  ['CALIBRATING SPECTRAL MAPS', 'Calculating parallax drift through local interstellar clouds.'],
  ['ESTABLISHING EVENT HORIZON', 'Bending spacetime geometry for zero-latency traversal.'],
  ['HARVESTING COSMIC RADIATION', 'Gathering stray photons from distant stellar nurseries.'],
  ['STABILIZING WARP CORE TENSOR', 'Neutralizing local gravitational anomalies for liftoff.'],
  ['ESTABLISHING INTERGALACTIC LINK', 'Connecting to the deep space radio communications matrix.'],
  ['TRANSCENDING COSMIC BOUNDARIES', 'Preparing for full velocity departure into the void.'],
] as const

// Authentic deep-space imagery from NASA/ESA archives.
const NASA_NEBULA_PRESETS = [
  { name: 'Procedural Deep Nebula', url: '' },
  { name: 'Carina Nebula (NASA Hubble)', url: 'https://images-assets.nasa.gov/image/PIA15817/PIA15817~medium.jpg' },
  { name: 'Pillars of Creation (Hubble/Webb)', url: 'https://images-assets.nasa.gov/image/PIA17563/PIA17563~medium.jpg' },
  { name: 'Veil Nebula Remnant', url: 'https://images-assets.nasa.gov/image/gsfc_20171208_archive_e001435/gsfc_20171208_archive_e001435~medium.jpg' },
] as const

const PALETTES: Record<PaletteKey, readonly string[]> = {
  neon: ['#00f2fe', '#7f00ff', '#ff2d95', '#38bdf8', '#a78bfa'],
  cyan: ['#22d3ee', '#06b6d4', '#67e8f9', '#38bdf8', '#a5f3fc'],
  violet: ['#8b5cf6', '#c084fc', '#e879f9', '#6366f1', '#a78bfa'],
  amber: ['#f59e0b', '#fb7185', '#fbbf24', '#f97316', '#fde68a'],
}

const PHASE_LABELS = [
  { at: 0, label: 'CALIBRATING SPECTRAL NEBULA' },
  { at: 18, label: 'HARVESTING PLASMA PARTICLES' },
  { at: 38, label: 'MAPPING INTERSTELLAR CURRENTS' },
  { at: 58, label: 'SYNCHRONIZING WARP CORE' },
  { at: 78, label: 'STABILIZING EVENT HORIZON' },
  { at: 95, label: 'FINALIZING JUMP COORDINATES' },
] as const

interface AstraBootScreenProps {
  onComplete?: () => void
  /** Minimum boot duration in ms (normal mode). Defaults to 5000. */
  durationMs?: number
  /** Fast test duration in ms. Defaults to 1000. */
  fastDurationMs?: number
  /** Start in fast mode. Defaults to false. */
  defaultFast?: boolean
}

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ')
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3)
}

function pickRandomMessage(excludeTitle?: string): Message {
  const pool = ADVANCED_TRANSMISSIONS.filter((m) => m[0] !== excludeTitle)
  const list = pool.length > 0 ? pool : ADVANCED_TRANSMISSIONS
  return list[Math.floor(Math.random() * list.length)]
}

function getPhaseLabel(progress: number, isFullyLoaded: boolean, launching: boolean) {
  if (launching || progress >= 100) return 'WARP VELOCITY ENGAGED'
  if (progress >= 99 && !isFullyLoaded) return 'AWAITING GALACTIC TRANSMISSION...'
  for (let i = PHASE_LABELS.length - 1; i >= 0; i--) {
    if (progress >= PHASE_LABELS[i].at) return PHASE_LABELS[i].label
  }
  return PHASE_LABELS[0].label
}

export function AstraBootScreen({
  onComplete,
  durationMs = 5000,
  fastDurationMs = 1000,
  defaultFast = false,
}: AstraBootScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(true)
  const [fast, setFast] = useState(defaultFast)
  const [progress, setProgress] = useState(0)
  const [launching, setLaunching] = useState(false)
  const [isFullyLoaded, setIsFullyLoaded] = useState(false)
  const [message, setMessage] = useState<Message>(ADVANCED_TRANSMISSIONS[0])
  const [replayKey, setReplayKey] = useState(0)
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0)
  const [palette, setPalette] = useState<PaletteKey>('neon')
  const [bgReady, setBgReady] = useState(false)

  // Animation/state refs (keeps the canvas loop stable and avoids restart jumps).
  const paletteRef = useRef<PaletteKey>(palette)
  const launchingRef = useRef(false)
  const reducedMotionRef = useRef(false)
  const progressRef = useRef(0)
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0, active: false })
  const bgImageRef = useRef<HTMLImageElement | null>(null)
  const starsRef = useRef<Star[]>([])
  const dustRef = useRef<DustParticle[]>([])
  const shootsRef = useRef<ShootingStar[]>([])
  const blobsRef = useRef<NebulaBlob[]>([])
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 })
  const completedRef = useRef(false)
  const onCompleteRef = useRef(onComplete)
  const isFullyLoadedRef = useRef(false)

  onCompleteRef.current = onComplete
  paletteRef.current = palette
  launchingRef.current = launching
  progressRef.current = progress
  isFullyLoadedRef.current = isFullyLoaded

  const selectedPreset = NASA_NEBULA_PRESETS[selectedPresetIndex]

  // Track real page load so the boot can hold at 99% until assets are ready.
  useEffect(() => {
    if (typeof document === 'undefined') return
    const checkLoad = () => {
      if (document.readyState === 'complete') setIsFullyLoaded(true)
    }
    checkLoad()
    window.addEventListener('load', checkLoad)
    return () => window.removeEventListener('load', checkLoad)
  }, [])

  // Respect reduced-motion preferences.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => {
      reducedMotionRef.current = mq.matches
    }
    apply()
    mq.addEventListener?.('change', apply)
    return () => mq.removeEventListener?.('change', apply)
  }, [])

  // Preload the selected NASA texture (graceful fallback to procedural on error).
  useEffect(() => {
    const preset = NASA_NEBULA_PRESETS[selectedPresetIndex]
    let cancelled = false
    setBgReady(false)

    if (!preset.url) {
      bgImageRef.current = null
      return () => {
        cancelled = true
      }
    }

    const img = new Image()
    img.decoding = 'async'
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      bgImageRef.current = img
      setBgReady(true)
    }
    img.onerror = () => {
      if (cancelled) return
      // Fall back to procedural nebula if the archive image can't be loaded/CORS-blocked.
      bgImageRef.current = null
      setBgReady(false)
    }
    img.src = preset.url

    return () => {
      cancelled = true
      img.onload = null
      img.onerror = null
    }
  }, [selectedPresetIndex])

  // Cycle advanced transmission messages during boot (clean sci-fi telemetry feel).
  useEffect(() => {
    if (!visible || launching) return
    setMessage((prev) => prev ?? pickRandomMessage())
    const id = window.setInterval(() => {
      setMessage((prev) => pickRandomMessage(prev?.[0]))
    }, fast ? 700 : 1600)
    return () => window.clearInterval(id)
  }, [visible, launching, fast, replayKey])

  // Sequenced boot timer: smooth progress, holds at 99% until fully loaded, then launches.
  useEffect(() => {
    if (!visible) return

    completedRef.current = false
    setProgress(0)
    setLaunching(false)
    setMessage(pickRandomMessage())

    const duration = fast ? fastDurationMs : durationMs
    const started = performance.now()
    let raf = 0
    let launchTimer = 0

    const tick = (now: number) => {
      const elapsed = now - started
      const raw = clamp(elapsed / duration, 0, 1)
      const eased = easeOutCubic(raw) * 100

      // Never finish before the real page load completes.
      const gate = isFullyLoadedRef.current ? 100 : 99
      const value = Math.min(gate, eased)
      setProgress(value)

      if (value < 100) {
        raf = requestAnimationFrame(tick)
      } else if (!completedRef.current) {
        completedRef.current = true
        setLaunching(true)
        launchTimer = window.setTimeout(() => {
          setVisible(false)
          onCompleteRef.current?.()
        }, reducedMotionRef.current ? 250 : 1100)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(launchTimer)
    }
  }, [fast, replayKey, visible, durationMs, fastDurationMs])

  // Build the starfield and nebula blobs once (and on resize) for stable, lag-free rendering.
  const rebuildScene = useCallback((width: number, height: number) => {
    const area = width * height
    const starCount = clamp(Math.round(area / 3200), 220, 520)
    const dustBudget = 140

    const tintPool = ['#ffffff', '#dbeafe', '#bae6fd', '#fbcfe8', '#ddd6fe', '#fde68a']
    starsRef.current = Array.from({ length: starCount }, () => {
      const z = Math.random() * 0.9 + 0.1
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        z,
        size: (1 - z) * 2.2 + 0.25,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.4 + Math.random() * 1.4,
        tint: tintPool[Math.floor(Math.random() * tintPool.length)],
      }
    })

    // Keep existing dust but cap it to avoid runaway particles.
    if (dustRef.current.length > dustBudget) {
      dustRef.current.length = dustBudget
    }

    // Soft procedural gas blobs (rendered as layered radial gradients).
    const colors = PALETTES[paletteRef.current]
    blobsRef.current = [
      { x: 0.28, y: 0.35, r: 0.55, color: colors[0], alpha: 0.34, dx: 0.08, dy: 0.05, speed: 0.18, phase: 0.0 },
      { x: 0.72, y: 0.62, r: 0.48, color: colors[2], alpha: 0.28, dx: 0.06, dy: 0.08, speed: 0.14, phase: 1.2 },
      { x: 0.56, y: 0.28, r: 0.34, color: colors[1], alpha: 0.22, dx: 0.05, dy: 0.06, speed: 0.16, phase: 2.1 },
      { x: 0.40, y: 0.74, r: 0.30, color: colors[3], alpha: 0.18, dx: 0.07, dy: 0.04, speed: 0.12, phase: 0.7 },
      { x: 0.62, y: 0.46, r: 0.22, color: colors[4], alpha: 0.16, dx: 0.04, dy: 0.05, speed: 0.2, phase: 1.8 },
    ]
  }, [])

  // Main canvas renderer: nebula + NASA layer + stars + parallax + stardust + warp streaks.
  useEffect(() => {
    if (!visible) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) return

    let raf = 0
    let lastTime = performance.now()
    let shootCooldown = 0

    const setSize = () => {
      const dpr = clamp(window.devicePixelRatio || 1, 1, 2)
      const w = window.innerWidth
      const h = window.innerHeight
      sizeRef.current = { w, h, dpr }
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      canvas.style.width = `${w}px`
      canvas.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (pointerRef.current.tx === 0 && pointerRef.current.ty === 0) {
        pointerRef.current.tx = w / 2
        pointerRef.current.ty = h / 2
        pointerRef.current.x = w / 2
        pointerRef.current.y = h / 2
      }
      rebuildScene(w, h)
    }

    const spawnDust = (x: number, y: number, burst: number) => {
      const colors = PALETTES[paletteRef.current]
      for (let i = 0; i < burst; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = Math.random() * 1.4 + 0.2
        dustRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 2.4 + 0.6,
          life: 42 + Math.random() * 24,
          maxLife: 66,
          color: colors[Math.floor(Math.random() * colors.length)],
        })
      }
      if (dustRef.current.length > 220) {
        dustRef.current.splice(0, dustRef.current.length - 220)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.tx = e.clientX
      pointerRef.current.ty = e.clientY
      if (!pointerRef.current.active) {
        pointerRef.current.active = true
        pointerRef.current.x = e.clientX
        pointerRef.current.y = e.clientY
      }
      if (!reducedMotionRef.current) spawnDust(e.clientX, e.clientY, 2)
    }

    const onPointerLeave = () => {
      pointerRef.current.active = false
    }

    const drawNebula = (time: number, w: number, h: number) => {
      // Deep-space base.
      const base = ctx.createLinearGradient(0, 0, 0, h)
      base.addColorStop(0, '#02010a')
      base.addColorStop(0.45, '#050314')
      base.addColorStop(1, '#02010a')
      ctx.fillStyle = base
      ctx.fillRect(0, 0, w, h)

      const p = pointerRef.current
      const px = (p.x / Math.max(w, 1) - 0.5) * 2
      const py = (p.y / Math.max(h, 1) - 0.5) * 2

      // Real NASA image layer (subtle, blended behind procedural glow).
      const img = bgImageRef.current
      if (img && img.naturalWidth > 0) {
        const scale = Math.max(w / img.width, h / img.height) * 1.06
        const drawW = img.width * scale
        const drawH = img.height * scale
        const dx = (w - drawW) / 2 + px * -18
        const dy = (h - drawH) / 2 + py * -18
        ctx.save()
        ctx.globalAlpha = 0.42
        ctx.filter = 'saturate(1.25) contrast(1.08) brightness(0.72)'
        ctx.drawImage(img, dx, dy, drawW, drawH)
        ctx.filter = 'none'
        // Color wash to integrate the photo with the active palette.
        const wash = ctx.createRadialGradient(w * 0.5, h * 0.45, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.7)
        wash.addColorStop(0, `${PALETTES[paletteRef.current][0]}22`)
        wash.addColorStop(0.55, `${PALETTES[paletteRef.current][1]}14`)
        wash.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.globalCompositeOperation = 'screen'
        ctx.fillStyle = wash
        ctx.fillRect(0, 0, w, h)
        ctx.restore()
      }

      // Procedural glowing gas clouds (layered radial gradients).
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      const t = time * 0.00022
      for (const blob of blobsRef.current) {
        // Refresh blob color from current palette while keeping motion stable.
        const paletteColorsLocal = PALETTES[paletteRef.current]
        const colorIndex = blobsRef.current.indexOf(blob) % paletteColorsLocal.length
        const color = paletteColorsLocal[colorIndex] ?? blob.color
        const bx = (blob.x + Math.sin(t * blob.speed + blob.phase) * blob.dx) * w + px * 28
        const by = (blob.y + Math.cos(t * blob.speed * 0.9 + blob.phase) * blob.dy) * h + py * 20
        const r = blob.r * Math.max(w, h)
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, r)
        g.addColorStop(0, `${color}${Math.round(blob.alpha * 255).toString(16).padStart(2, '0')}`)
        g.addColorStop(0.35, `${color}22`)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }
      ctx.restore()

      // Soft vignette for depth.
      const vignette = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.2, w * 0.5, h * 0.5, Math.max(w, h) * 0.78)
      vignette.addColorStop(0, 'rgba(0,0,0,0)')
      vignette.addColorStop(1, 'rgba(0,0,0,0.62)')
      ctx.fillStyle = vignette
      ctx.fillRect(0, 0, w, h)
    }

    const drawStars = (time: number, dt: number, w: number, h: number) => {
      const p = pointerRef.current
      const px = (p.x / Math.max(w, 1) - 0.5)
      const py = (p.y / Math.max(h, 1) - 0.5)
      const launchingNow = launchingRef.current
      const speedBoost = launchingNow ? 1 + easeOutCubic(clamp(progressRef.current / 100, 0, 1)) * 10 : 1
      const warp = launchingNow ? clamp((progressRef.current - 90) / 10, 0, 1) : 0

      for (const star of starsRef.current) {
        // Parallax drift + forward travel.
        star.y += (8 + (1 - star.z) * 26) * dt * speedBoost
        star.x += px * (1 - star.z) * 8 * dt
        if (star.y > h + 10) {
          star.y = -10
          star.x = Math.random() * w
        }
        if (star.x < -10) star.x = w + 10
        if (star.x > w + 10) star.x = -10

        const twinkle = 0.55 + (Math.sin(time * 0.0012 * star.twinkle + star.phase) + 1) * 0.25
        const alpha = clamp(twinkle * (0.55 + (1 - star.z) * 0.55), 0.12, 1)
        ctx.globalAlpha = alpha
        ctx.fillStyle = star.tint

        if (warp > 0.02) {
          // Warp streaks at launch.
          const len = (1 - star.z) * (18 + warp * 120)
          const x = star.x - px * len * 0.25
          const y = star.y - len
          const grad = ctx.createLinearGradient(x, y, star.x, star.y)
          grad.addColorStop(0, 'rgba(255,255,255,0)')
          grad.addColorStop(1, star.tint)
          ctx.strokeStyle = grad
          ctx.lineWidth = Math.max(0.4, star.size * 0.7)
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(star.x, star.y)
          ctx.stroke()
        } else {
          ctx.beginPath()
          ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    const drawDust = (dt: number) => {
      const launchingNow = launchingRef.current
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      for (let i = dustRef.current.length - 1; i >= 0; i--) {
        const p = dustRef.current[i]
        p.x += p.vx * (dt * 60)
        p.y += p.vy * (dt * 60) - (launchingNow ? dt * 140 : 0)
        p.vx *= 0.965
        p.vy *= 0.965
        p.life -= dt * 60
        if (p.life <= 0) {
          dustRef.current.splice(i, 1)
          continue
        }
        const t = clamp(p.life / p.maxLife, 0, 1)
        ctx.globalAlpha = t * 0.75
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * (0.4 + t * 0.8), 0, Math.PI * 2)
        ctx.fill()

        // Soft glow halo.
        ctx.globalAlpha = t * 0.18
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 3.2 * (0.4 + t * 0.8), 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
      ctx.globalAlpha = 1
    }

    const drawShootingStars = (dt: number, w: number, h: number) => {
      if (reducedMotionRef.current) return
      shootCooldown -= dt
      const canSpawn = shootCooldown <= 0 && shootsRef.current.length < 2 && !launchingRef.current
      if (canSpawn && Math.random() < 0.015) {
        const fromLeft = Math.random() > 0.5
        const x = fromLeft ? Math.random() * w * 0.3 : w * 0.7 + Math.random() * w * 0.3
        const y = Math.random() * h * 0.35
        const speed = 420 + Math.random() * 260
        const angle = fromLeft ? Math.PI * 0.18 : Math.PI * 0.82
        shootsRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + 120,
          life: 0.9 + Math.random() * 0.4,
          maxLife: 1.3,
          length: 90 + Math.random() * 80,
        })
        shootCooldown = 1.8 + Math.random() * 2.8
      }

      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      for (let i = shootsRef.current.length - 1; i >= 0; i--) {
        const s = shootsRef.current[i]
        s.x += s.vx * dt
        s.y += s.vy * dt
        s.life -= dt
        if (s.life <= 0 || s.x < -200 || s.x > w + 200 || s.y > h + 200) {
          shootsRef.current.splice(i, 1)
          continue
        }
        const t = clamp(s.life / s.maxLife, 0, 1)
        const tailX = s.x - (s.vx / 600) * s.length
        const tailY = s.y - (s.vy / 600) * s.length
        const grad = ctx.createLinearGradient(tailX, tailY, s.x, s.y)
        grad.addColorStop(0, 'rgba(255,255,255,0)')
        grad.addColorStop(1, `rgba(255,255,255,${0.85 * t})`)
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.6
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()
        ctx.fillStyle = `rgba(255,255,255,${0.9 * t})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }

    const render = (time: number) => {
      const dt = clamp((time - lastTime) / 1000, 0.001, 0.05)
      lastTime = time
      const { w, h } = sizeRef.current

      // Smooth pointer parallax.
      const p = pointerRef.current
      const follow = reducedMotionRef.current ? 1 : 0.045
      p.x += (p.tx - p.x) * follow
      p.y += (p.ty - p.y) * follow

      drawNebula(time, w, h)
      drawStars(time, dt, w, h)
      drawShootingStars(dt, w, h)
      drawDust(dt)

      raf = requestAnimationFrame(render)
    }

    setSize()
    window.addEventListener('resize', setSize, { passive: true })
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave, { passive: true })
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', setSize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
    }
  }, [visible, rebuildScene])

  const handleReplay = useCallback((isFast: boolean) => {
    setFast(isFast)
    setVisible(true)
    setReplayKey((k) => k + 1)
  }, [])

  const statusText = useMemo(
    () => getPhaseLabel(progress, isFullyLoaded, launching),
    [progress, isFullyLoaded, launching],
  )

  const progressDisplay = Math.round(clamp(progress, 0, 100))

  if (!visible) return null

  return (
    <div
      className={cx(styles['astra-boot'], launching ? styles['is-launching'] : undefined)}
      role="status"
      aria-live="polite"
      aria-label="AstraNova boot sequence"
      data-palette={palette}
    >
      <canvas ref={canvasRef} className={styles['astra-boot__canvas']} aria-hidden="true" />

      {/* Subtle cinematic overlays (no audio, no heavy 3D). */}
      <div className={styles['astra-boot__vignette']} aria-hidden="true" />
      <div className={styles['astra-boot__grain']} aria-hidden="true" />
      <div className={cx(styles['astra-boot__plasma'], launching ? styles['is-active'] : undefined)} aria-hidden="true" />

      <div className={cx(styles['astra-boot__content'], launching ? styles['is-liftoff'] : undefined)}>
        {/* Quantum core reactor */}
        <div className={styles['astra-core']} aria-hidden="true">
          <div className={styles['astra-core__halo']} />
          <div className={cx(styles['astra-core__ring'], styles['astra-core__ring--outer'])} />
          <div className={cx(styles['astra-core__ring'], styles['astra-core__ring--mid'])} />
          <div className={cx(styles['astra-core__ring'], styles['astra-core__ring--inner'])} />
          <div className={styles['astra-core__nucleus']}>
            <span className={styles['astra-core__spark']} />
          </div>
        </div>

        <div className={styles['astra-brand']} aria-label="AstraNova">
          <span className={styles['astra-brand__main']}>ASTRA</span>
          <span className={styles['astra-brand__accent']}>NOVA</span>
        </div>

        <p className={styles['astra-kicker']}>DEEP SPACE INITIALIZATION SEQUENCE</p>

        <div className={styles['astra-message']} key={message[0]}>
          <h1 className={styles['astra-message__title']}>
            <span className={styles['astra-message__title-text']}>{message[0]}</span>
            <span className={styles['astra-message__cursor']} aria-hidden="true">
              |
            </span>
          </h1>
          <p className={styles['astra-message__subtitle']}>{message[1]}</p>
        </div>

        <div className={styles['astra-progress']} aria-label={`Boot progress ${progressDisplay} percent`}>
          <div className={styles['astra-progress__track']}>
            <div className={styles['astra-progress__fill']} style={{ width: `${progressDisplay}%` }} />
            <div className={styles['astra-progress__glow']} style={{ left: `${progressDisplay}%` }} />
          </div>
          <div className={styles['astra-progress__meta']}>
            <span className={styles['astra-progress__percent']}>{progressDisplay}%</span>
            <span className={styles['astra-progress__status']}>{statusText}</span>
          </div>
        </div>

        <div className={styles['astra-controls']} aria-label="Boot display controls">
          <div className={styles['astra-controls__group']}>
            <span className={styles['astra-controls__label']}>Cosmic atmosphere</span>
            <div className={styles['astra-palette']} role="radiogroup" aria-label="Color palette">
              {(Object.keys(PALETTES) as PaletteKey[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={palette === p}
                  className={cx(styles['astra-palette__btn'], styles[`is-${p}`], palette === p ? styles['is-active'] : undefined)}
                  onClick={() => setPalette(p)}
                >
                  <span className={styles['astra-palette__dot']} aria-hidden="true" />
                  <span className={styles['astra-palette__name']}>{p}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles['astra-controls__group']}>
            <label className={styles['astra-controls__label']} htmlFor="astra-nasa-preset">
              NASA space archive
            </label>
            <div className={styles['astra-select-wrap']}>
              <select
                id="astra-nasa-preset"
                className={styles['astra-select']}
                value={selectedPresetIndex}
                onChange={(e) => setSelectedPresetIndex(Number(e.target.value))}
              >
                {NASA_NEBULA_PRESETS.map((item, idx) => (
                  <option key={item.name} value={idx}>
                    {item.name}
                  </option>
                ))}
              </select>
              <span className={styles['astra-select-wrap__chevron']} aria-hidden="true">
                ▾
              </span>
            </div>
            <span className={styles['astra-controls__hint']}>
              {selectedPreset.url
                ? bgReady
                  ? 'Archive image blended with live nebula glow.'
                  : 'Loading archive imagery (procedural glow active).'
                : 'Pure procedural nebula rendering.'}
            </span>
          </div>

          <div className={styles['astra-controls__actions']}>
            <button type="button" className={styles['astra-btn']} onClick={() => handleReplay(false)}>
              <span className={styles['astra-btn__label']}>Replay launch</span>
              <span className={styles['astra-btn__meta']}>5s</span>
            </button>
            <button type="button" className={cx(styles['astra-btn'], styles['astra-btn--primary'])} onClick={() => handleReplay(true)}>
              <span className={styles['astra-btn__label']}>Quick test</span>
              <span className={styles['astra-btn__meta']}>1s</span>
            </button>
          </div>
        </div>

        <p className={styles['astra-footnote']}>
          <span className={styles['astra-footnote__dot']} aria-hidden="true" />
          Live 2D nebula renderer / cursor-reactive stardust / no audio
        </p>
      </div>
    </div>
  )
}

export default AstraBootScreen
