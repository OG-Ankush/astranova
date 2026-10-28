'use client'

import { useEffect, useRef, useState } from 'react'

type Message = readonly [string, string]

const STANDARD: Message[] = [
  ['INITIALIZING COSMIC ENGINES', "The universe didn't build itself."],
  ['CALIBRATING STAR MAPS', 'Your destination is beyond ordinary.'],
  ['SYNCHRONIZING GALACTIC NETWORK', 'Connecting you to another dimension.'],
  ['CHARGING HYPERDRIVE', 'Ordinary loading is so last universe.'],
  ['BYPASSING LIGHT SPEED', 'Einstein asked us not to do this.'],
  ['OPENING THE STARGATE', 'Reality is about to get an upgrade.'],
  ['ESTABLISHING ORBIT', "You're right where the universe wants you."],
  ['PREPARING LAUNCH SEQUENCE', "Strap in. We're going somewhere."],
]
const EASTER: Message[] = [
  ['CONTACTING EXTRATERRESTRIALS', 'The aliens have been notified. Please remain calm.'],
  ['CAT IN THE THRUSTER', 'Removing feline from the warp reactor...'],
]

export function AstraBootScreen() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [visible, setVisible] = useState(true)
  const [fast, setFast] = useState(false)
  const [easter, setEaster] = useState(false)
  const [muted, setMuted] = useState(true)
  const [progress, setProgress] = useState(0)
  const [launching, setLaunching] = useState(false)
  const [isFullyLoaded, setIsFullyLoaded] = useState(false)
  const [message, setMessage] = useState<Message>(STANDARD[7] ?? STANDARD[0])
  const [replayKey, setReplayKey] = useState(0)

  // Track actual page/network load status for slow network handling
  useEffect(() => {
    const checkLoad = () => {
      if (document.readyState === 'complete') {
        setIsFullyLoaded(true)
      }
    }
    checkLoad()
    window.addEventListener('load', checkLoad)
    return () => window.removeEventListener('load', checkLoad)
  }, [])

  useEffect(() => {
    const messages = easter || Math.random() < 0.1 ? EASTER : STANDARD
    setMessage(messages[Math.floor(Math.random() * messages.length)] ?? STANDARD[0])
    setProgress(0)
    setLaunching(false)
    
    const duration = fast ? 1000 : 5000 // Minimum 5-second sequence for all users
    const started = performance.now()
    let raf = 0

    const tick = (now: number) => {
      const elapsed = now - started
      let value = Math.min(100, (elapsed / duration) * 100)

      // Slow network safeguard: if 5 seconds pass but assets aren't loaded, pause at 99% infinitely
      if (value >= 99 && !isFullyLoaded) {
        value = 99
      }

      setProgress(value)

      if (value < 100) {
        raf = requestAnimationFrame(tick)
      } else {
        setLaunching(true)
        window.setTimeout(() => setVisible(false), 700)
      }
    }

    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf) }
  }, [fast, easter, replayKey, isFullyLoaded])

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

    const stars = Array.from({ length: 350 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.8 + 0.3,
      phase: Math.random() * Math.PI * 2,
    }))

    const dust: { x: number; y: number; vx: number; vy: number; size: number; life: number; maxLife: number; color: string }[] = []
    const cosmicColors = ['#00f2fe', '#7f00ff', '#ff007f', '#ffd16b', '#ffffff']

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

    const move = (event: PointerEvent) => {
      targetPointer = { x: event.clientX, y: event.clientY }
      for (let i = 0; i < 2; i++) {
        const angle = Math.random() * Math.PI * 2
        const speed = Math.random() * 2 + 0.5
        dust.push({
          x: event.clientX,
          y: event.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 3 + 1,
          life: 40,
          maxLife: 40,
          color: cosmicColors[Math.floor(Math.random() * cosmicColors.length)]
        })
      }
    }

    const draw = (time: number) => {
      pointer.x += (targetPointer.x - pointer.x) * 0.08
      pointer.y += (targetPointer.y - pointer.y) * 0.08

      ctx.clearRect(0, 0, width, height)

      // Background Nebula Glow
      const t = time * 0.0008
      const gradX1 = width * 0.3 + Math.sin(t) * 150
      const gradY1 = height * 0.3 + Math.cos(t * 0.8) * 100
      const nebula1 = ctx.createRadialGradient(gradX1, gradY1, 20, gradX1, gradY1, width * 0.6)
      nebula1.addColorStop(0, 'rgba(127, 0, 255, 0.22)')
      nebula1.addColorStop(0.5, 'rgba(0, 242, 254, 0.08)')
      nebula1.addColorStop(1, 'rgba(1, 1, 5, 0)')
      ctx.fillStyle = nebula1
      ctx.fillRect(0, 0, width, height)

      // Parallax Stars (Intense warp speed streak during launch)
      const driftX = (pointer.x / Math.max(width, 1) - 0.5) * 25
      const driftY = (pointer.y / Math.max(height, 1) - 0.5) * 25

      stars.forEach((star) => {
        const x = (star.x * width + driftX * star.size) % width
        const y = (star.y * height + driftY * star.size - (launching ? time * 6 : 0)) % height
        const alpha = 0.2 + (Math.sin(time * 0.003 + star.phase) + 1) * 0.4
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
        ctx.beginPath()
        ctx.arc(x < 0 ? x + width : x, y < 0 ? y + height : y, star.size * (launching ? 3 : 1), 0, Math.PI * 2)
        ctx.fill()
      })

      // Additive Neon Particles & Exhaust Dust
      ctx.globalCompositeOperation = 'lighter'
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i]
        p.x += p.vx
        p.y += p.vy + (launching ? 20 : 0)
        p.vx *= 0.95
        p.vy *= 0.95
        p.life -= 1

        if (p.life <= 0) {
          dust.splice(i, 1)
          continue
        }

        const progress = p.life / p.maxLife
        ctx.fillStyle = p.color
        ctx.globalAlpha = progress * 0.9
        ctx.shadowBlur = 15
        ctx.shadowColor = p.color

        ctx.beginPath()
        ctx.arc(p.x, p.y, Math.max(0.2, p.size * progress), 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.globalCompositeOperation = 'source-over'
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0

      raf = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [launching])

  if (!visible) return null

  const status = progress < 26 ? 'INITIALIZING SYSTEMS' : progress < 51 ? 'CALIBRATING ORBIT' : progress < 86 ? 'BREACHING THE ATMOSPHERE' : progress < 100 && !isFullyLoaded ? 'WAITING FOR GALACTIC TRANSMISSION...' : progress < 100 ? 'STABILIZING WARP CORE' : 'LIFTOFF & WARP ENGAGED!'
  const restart = (isFast = false, rare = false) => { setFast(isFast); setEaster(rare); setVisible(true); setReplayKey((key) => key + 1) }

  return (
    <div className={`astra-boot-container ${launching ? 'launching' : ''}`} role="status" aria-live="polite" aria-label="Loading AstraNOVA">
      <canvas ref={canvasRef} className="astra-boot-canvas" aria-hidden="true" />
      
      {/* Cinematic Expanding Shockwave & Plasma Gas Plume Screen Cover */}
      <div className={`astra-plume-overlay ${launching ? 'active' : ''}`} aria-hidden="true">
        <div className="plume-shockwave" />
        <div className="plume-fire-glow" />
      </div>

      <button type="button" className="astra-boot-audio" onClick={() => setMuted((value) => !value)}>
        {muted ? 'SOUND OFF' : 'SOUND ON'}
      </button>

      <div className={`astra-boot-content ${launching ? 'liftoff' : ''}`}>
        {/* Advanced Vector Rocket */}
        <div className="astra-advanced-rocket" aria-hidden="true">
          <svg viewBox="0 0 100 180" className="rocket-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M30 120 L10 150 L30 140 Z" fill="url(#metalGrad)" />
            <path d="M70 120 L90 150 L70 140 Z" fill="url(#metalGrad)" />
            <path d="M50 10 C30 50 30 110 35 150 L65 150 C70 110 70 50 50 10 Z" fill="url(#bodyGrad)" stroke="#00f2fe" strokeWidth="1.5" />
            <circle cx="50" cy="55" r="10" fill="url(#glassGrad)" stroke="#00f2fe" strokeWidth="1" />
            <ellipse cx="48" cy="52" rx="4" ry="2" fill="#ffffff" opacity="0.7" />
            <rect x="40" y="150" width="20" height="15" rx="3" fill="#1e1b4b" stroke="#7f00ff" strokeWidth="1.5" />
            
            <defs>
              <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0f172a" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>
              <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7f00ff" />
                <stop offset="100%" stopColor="#00f2fe" />
              </linearGradient>
              <radialGradient id="glassGrad" cx="30%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#00f2fe" />
                <stop offset="100%" stopColor="#1e1b4b" />
              </radialGradient>
            </defs>
          </svg>
          <div className={`rocket-flame ${launching ? 'afterburner-active' : ''}`} />
        </div>

        <div className="astra-boot-brand">ASTRA<span>NOVA</span></div>
        <div className="astra-boot-title">{message?.[0] ?? STANDARD[0][0]}<b>|</b></div>
        <p>{message?.[1] ?? STANDARD[0][1]}</p>
        
        <div className="astra-boot-progress">
          <span style={{ transform: `translateX(${progress - 100}%)` }} />
        </div>
        
        <div className="astra-boot-status">
          <strong>{Math.round(progress)}%</strong>
          <span>{status}</span>
        </div>

        <div className="astra-boot-actions">
          <button type="button" onClick={() => restart(false, false)}>REPLAY LAUNCH (5S)</button>
          <button type="button" onClick={() => restart(true, false)}>TEST FAST (1S)</button>
          <button type="button" onClick={() => restart(false, true)}>EASTER EGG</button>
        </div>
      </div>
    </div>
  )
}
