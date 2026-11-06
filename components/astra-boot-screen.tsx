'use client'

import React, { useEffect, useRef, useState } from 'react'

type Message = readonly [string, string]

const ADVANCED_TRANSMISSIONS: Message[] = [
  ['SYNCHRONIZING QUANTUM RESONANCE', 'Aligning subatomic particles with dark matter density vectors.'],
  ['INITIALIZING NEBULAR ION DRIVE', 'Synthesizing plasma clouds to fuel deep-space transition.'],
  ['CALIBRATING SPECTRAL MAPS', 'Calculating parallax drift through local interstellar clouds.'],
  ['ESTABLISHING EVENT HORIZON', 'Bending spacetime geometry for zero-latency traversal.'],
  ['HARVESTING COSMIC RADIATION', 'Gathering stray photons from distant stellar nurseries.'],
  ['STABILIZING WARP CORE TENSOR', 'Neutralizing local gravitational anomalies for liftoff.'],
  ['ESTABLISHING INTERGALACTIC LINK', 'Connecting to the deep space radio communications matrix.'],
  ['TRANSCENDING COSMIC BOUNDARIES', 'Preparing for full velocity departure into the void.'],
]

// Authentic deep-space imagery from NASA/ESA archives
const NASA_NEBULA_PRESETS = [
  { name: 'Procedural Deep Nebula', url: '' },
  { name: 'Carina Nebula (NASA Hubble)', url: 'https://images-assets.nasa.gov/image/PIA15817/PIA15817~medium.jpg' },
  { name: 'Pillars of Creation (Hubble/Webb)', url: 'https://images-assets.nasa.gov/image/PIA17563/PIA17563~medium.jpg' },
  { name: 'Veil Nebula Remnant', url: 'https://images-assets.nasa.gov/image/gsfc_20171208_archive_e001435/gsfc_20171208_archive_e001435~medium.jpg' },
]

interface AstraBootScreenProps {
  onComplete?: () => void
}

export function AstraBootScreen({ onComplete }: AstraBootScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(true)
  const [fast, setFast] = useState(false)
  const [progress, setProgress] = useState(0)
  const [launching, setLaunching] = useState(false)
  const [isFullyLoaded, setIsFullyLoaded] = useState(false)
  const [message, setMessage] = useState<Message>(ADVANCED_TRANSMISSIONS[0])
  const [replayKey, setReplayKey] = useState(0)
  
  // Customization controls
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0)
  const [palette, setPalette] = useState<'neon' | 'cyan' | 'violet' | 'amber'>('neon')
  const bgImageRef = useRef<HTMLImageElement | null>(null)

  // Track page load state
  useEffect(() => {
    const checkLoad = () => {
      if (document.readyState === 'complete') setIsFullyLoaded(true)
    }
    checkLoad()
    window.addEventListener('load', checkLoad)
    return () => window.removeEventListener('load', checkLoad)
  }, [])

  // Preload NASA texture when preset changes
  useEffect(() => {
    const preset = NASA_NEBULA_PRESETS[selectedPresetIndex]
    if (preset.url) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.src = preset.url
      img.onload = () => { bgImageRef.current = img }
    } else {
      bgImageRef.current = null
    }
  }, [selectedPresetIndex])

  // Sequenced boot timer & fast test triggers
  useEffect(() => {
    const randomMsg = ADVANCED_TRANSMISSIONS[Math.floor(Math.random() * ADVANCED_TRANSMISSIONS.length)]
    setMessage(randomMsg)
    setProgress(0)
    setLaunching(false)

    const duration = fast ? 1000 : 5000
    const started = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - started
      let value = Math.min(100, (elapsed / duration) * 100)

      if (value >= 99 && !isFullyLoaded) {
        value = 99
      }

      setProgress(value)

      if (value < 100) {
        raf = requestAnimationFrame(tick)
      } else {
        setLaunching(true)
        window.setTimeout(() => {
          setVisible(false)
          if (onComplete) onComplete()
        }, 900)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [fast, replayKey, isFullyLoaded, onComplete])

  // Dynamic nebula & starfield renderer
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let width = 0
    let height = 0
    let pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    let targetPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 }

    // Generate star field
    const stars = Array.from({ length: 450 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 2.2 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.05 + 0.01,
      color: Math.random() > 0.8 ? '#00f2fe' : Math.random() > 0.6 ? '#ff007f' : '#ffffff',
    }))

    // Interactive glowing stardust
    const dustParticles: {
      x: number
      y: number
      vx: number
      vy: number
      size: number
      life: number
      maxLife: number
      color: string
    }[] = []

    const paletteColors = {
      neon: ['#00f2fe', '#7f00ff', '#ff007f', '#38bdf8'],
      cyan: ['#00f2fe', '#0284c7', '#38bdf8', '#a5f3fc'],
      violet: ['#7f00ff', '#c084fc', '#e879f9', '#3b82f6'],
      amber: ['#f59e0b', '#ef4444', '#fbbf24', '#f97316'],
    }[palette]

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const move = (e: PointerEvent) => {
      targetPointer = { x: e.clientX, y: e.clientY }
      for (let i = 0; i < 2; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = Math.random() * 1.5 + 0.3
        dustParticles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 2.5 + 0.8,
          life: 45,
          maxLife: 45,
          color: paletteColors[Math.floor(Math.random() * paletteColors.length)],
        })
      }
    }

    const render = (time: number) => {
      pointer.x += (targetPointer.x - pointer.x) * 0.05
      pointer.y += (targetPointer.y - pointer.y) * 0.05

      ctx.clearRect(0, 0, width, height)

      // Base Deep Space Void Background
      ctx.fillStyle = '#030208'
      ctx.fillRect(0, 0, width, height)

      // Render NASA authentic background if loaded
      if (bgImageRef.current) {
        ctx.save()
        ctx.globalAlpha = 0.35
        const img = bgImageRef.current
        const scale = Math.max(width / img.width, height / img.height)
        const x = (width - img.width * scale) / 2
        const y = (height - img.height * scale) / 2
        ctx.drawImage(img, x, y, img.width * scale, img.height * scale)
        ctx.restore()
      }

      // Procedural Volumetric Glowing Nebula Pass
      const t = time * 0.0004
      const pX = (pointer.x / width - 0.5) * 60
      const pY = (pointer.y / height - 0.5) * 60

      // Core Nebula Cloud 1
      const g1X = width * 0.4 + Math.sin(t) * 120 + pX
      const g1Y = height * 0.45 + Math.cos(t * 0.7) * 80 + pY
      const grad1 = ctx.createRadialGradient(g1X, g1Y, 10, g1X, g1Y, Math.max(width, height) * 0.55)
      grad1.addColorStop(0, `${paletteColors[0]}44`)
      grad1.addColorStop(0.4, `${paletteColors[1]}22`)
      grad1.addColorStop(1, 'transparent')
      ctx.fillStyle = grad1
      ctx.fillRect(0, 0, width, height)

      // Core Nebula Cloud 2 (Secondary Glow)
      const g2X = width * 0.65 + Math.cos(t * 0.9) * 140 - pX
      const g2Y = height * 0.55 + Math.sin(t * 0.6) * 100 - pY
      const grad2 = ctx.createRadialGradient(g2X, g2Y, 20, g2X, g2Y, Math.max(width, height) * 0.45)
      grad2.addColorStop(0, `${paletteColors[2]}3b`)
      grad2.addColorStop(0.5, `${paletteColors[3]}18`)
      grad2.addColorStop(1, 'transparent')
      ctx.fillStyle = grad2
      ctx.fillRect(0, 0, width, height)

      // Starfield & Atmospheric Parallax
      const warpMult = launching ? 12 : 1
      stars.forEach((star) => {
        const driftX = (pointer.x / width - 0.5) * 20 * star.size
        const driftY = (pointer.y / height - 0.5) * 20 * star.size - time * star.speed * warpMult
        let sx = (star.x * width + driftX) % width
        let sy = (star.y * height + driftY) % height
        if (sx < 0) sx += width
        if (sy < 0) sy += height

        const alpha = 0.3 + (Math.sin(time * 0.002 + star.phase) + 1) * 0.35
        ctx.fillStyle = star.color
        ctx.globalAlpha = alpha

        ctx.beginPath()
        if (launching) {
          // Warp Streak rendering
          ctx.rect(sx, sy, star.size, star.size * 18)
        } else {
          ctx.arc(sx, sy, star.size, 0, Math.PI * 2)
        }
        ctx.fill()
      })
      ctx.globalAlpha = 1

      // Cursor Particle Trails
      ctx.globalCompositeOperation = 'lighter'
      for (let i = dustParticles.length - 1; i >= 0; i--) {
        const p = dustParticles[i]
        p.x += p.vx
        p.y += p.vy + (launching ? -8 : 0)
        p.vx *= 0.96
        p.vy *= 0.96
        p.life -= 1

        if (p.life <= 0) {
          dustParticles.splice(i, 1)
          continue
        }

        const pct = p.life / p.maxLife
        ctx.fillStyle = p.color
        ctx.globalAlpha = pct * 0.85

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * pct, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1

      raf = requestAnimationFrame(render)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [palette, launching])

  if (!visible) return null

  const statusText =
    progress < 25
      ? 'CALIBRATING SPECTRAL NEBULA'
      : progress < 50
      ? 'HARVESTING PLASMA PARTICLES'
      : progress < 85
      ? 'SYNCHRONIZING INTERSTELLAR CORE'
      : progress < 100 && !isFullyLoaded
      ? 'WAITING FOR GALACTIC TRANSMISSION...'
      : progress < 100
      ? 'STABILIZING EVENT HORIZON'
      : 'WARP VELOCITY ENGAGED!'

  const triggerReplay = (isFast = false) => {
    setFast(isFast)
    setVisible(true)
    setReplayKey((k) => k + 1)
  }

  return (
    <div className={`astra-boot-container ${launching ? 'launch-active' : ''}`} role="status" aria-live="polite">
      <canvas ref={canvasRef} className="astra-boot-canvas" aria-hidden="true" />

      {/* Plasma Energy Flash overlay */}
      <div className={`astra-plasma-overlay ${launching ? 'active' : ''}`} />

      <div className={`astra-boot-content ${launching ? 'liftoff' : ''}`}>
        {/* Quantum Core Reactor Pulse replacing basic icon */}
        <div className="astra-quantum-core" aria-hidden="true">
          <div className="core-ring outer" />
          <div className="core-ring inner" />
          <div className="core-spark" />
        </div>

        <div className="astra-boot-brand">
          ASTRA<span>NOVA</span>
        </div>
        
        <div className="astra-boot-title">
          {message[0]}
          <span className="blinking-cursor">|</span>
        </div>
        <p className="astra-boot-subtitle">{message[1]}</p>

        {/* Dynamic Progress Bar */}
        <div className="astra-boot-progress">
          <div className="progress-fill" style={{ transform: `translateX(${progress - 100}%)` }} />
        </div>

        <div className="astra-boot-status">
          <strong className="status-percent">{Math.round(progress)}%</strong>
          <span className="status-label">{statusText}</span>
        </div>

        {/* Display Controls */}
        <div className="astra-boot-controls">
          <div className="control-group">
            <label>Cosmic Atmosphere:</label>
            <div className="palette-picker">
              {(['neon', 'cyan', 'violet', 'amber'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`palette-btn ${p} ${palette === p ? 'active' : ''}`}
                  onClick={() => setPalette(p)}
                >
                  {p.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <label>NASA Space Archive:</label>
            <select
              className="nasa-select"
              value={selectedPresetIndex}
              onChange={(e) => setSelectedPresetIndex(Number(e.target.value))}
            >
              {NASA_NEBULA_PRESETS.map((item, idx) => (
                <option key={item.name} value={idx}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="action-buttons">
            <button type="button" className="btn-action" onClick={() => triggerReplay(false)}>
              REPLAY LAUNCH (5S)
            </button>
            <button type="button" className="btn-action primary" onClick={() => triggerReplay(true)}>
              QUICK TEST (1S)
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}