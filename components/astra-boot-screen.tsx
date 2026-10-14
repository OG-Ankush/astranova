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
  const [message, setMessage] = useState<Message>(STANDARD[7])
  const [replayKey, setReplayKey] = useState(0)

  useEffect(() => {
    setMessage((easter || Math.random() < 0.1 ? EASTER : STANDARD)[Math.floor(Math.random() * (easter ? EASTER : STANDARD).length)])
    setProgress(0)
    const duration = fast ? 1200 : 5000
    const started = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const value = Math.min(100, ((now - started) / duration) * 100)
      setProgress(value)
      if (value < 100) raf = requestAnimationFrame(tick)
      else window.setTimeout(() => setVisible(false), fast ? 80 : 260)
    }
    raf = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(raf) }
  }, [fast, easter, replayKey])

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

    const stars = Array.from({ length: 350 }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 1.8 + 0.3,
      phase: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.0005 + 0.0001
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

    const touch = (event: TouchEvent) => {
      const point = event.touches[0]
      if (point) {
        targetPointer = { x: point.clientX, y: point.clientY }
        for (let i = 0; i < 15; i++) {
          const angle = Math.random() * Math.PI * 2
          const speed = Math.random() * 4 + 1
          dust.push({
            x: point.clientX,
            y: point.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 4 + 1.5,
            life: 50,
            maxLife: 50,
            color: '#7f00ff'
          })
        }
      }
    }

    const draw = (time: number) => {
      // Smooth pointer damping
      pointer.x += (targetPointer.x - pointer.x) * 0.08
      pointer.y += (targetPointer.y - pointer.y) * 0.08

      ctx.clearRect(0, 0, width, height)

      // 1. Procedural Advanced Nebula Background Gradient Orbs (Breathes with time)
      const t = time * 0.0008
      const gradX1 = width * 0.3 + Math.sin(t) * 150
      const gradY1 = height * 0.3 + Math.cos(t * 0.8) * 100
      const nebula1 = ctx.createRadialGradient(gradX1, gradY1, 20, gradX1, gradY1, width * 0.6)
      nebula1.addColorStop(0, 'rgba(127, 0, 255, 0.22)')
      nebula1.addColorStop(0.5, 'rgba(0, 242, 254, 0.08)')
      nebula1.addColorStop(1, 'rgba(1, 1, 5, 0)')
      ctx.fillStyle = nebula1
      ctx.fillRect(0, 0, width, height)

      const gradX2 = width * 0.7 + Math.cos(t * 0.7) * 180
      const gradY2 = height * 0.7 + Math.sin(t * 0.9) * 120
      const nebula2 = ctx.createRadialGradient(gradX2, gradY2, 30, gradX2, gradY2, width * 0.65)
      nebula2.addColorStop(0, 'rgba(255, 0, 127, 0.18)')
      nebula2.addColorStop(0.5, 'rgba(0, 153, 255, 0.06)')
      nebula2.addColorStop(1, 'rgba(1, 1, 5, 0)')
      ctx.fillStyle = nebula2
      ctx.fillRect(0, 0, width, height)

      // 2. Parallax Twinkling Starfield
      const driftX = (pointer.x / Math.max(width, 1) - 0.5) * 25
      const driftY = (pointer.y / Math.max(height, 1) - 0.5) * 25

      stars.forEach((star) => {
        const x = (star.x * width + driftX * (star.size * 2)) % width
        const y = (star.y * height + driftY * (star.size * 2)) % height
        const alpha = 0.2 + (Math.sin(time * 0.003 + star.phase) + 1) * 0.4
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
        ctx.beginPath()
        ctx.arc(x < 0 ? x + width : x, y < 0 ? y + height : y, star.size, 0, Math.PI * 2)
        ctx.fill()
      })

      // 3. Additive Blending Neon Particle Dust & Cursor Trails
      ctx.globalCompositeOperation = 'lighter'
      for (let i = dust.length - 1; i >= 0; i--) {
        const p = dust[i]
        p.x += p.vx
        p.y += p.vy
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
    window.addEventListener('touchstart', touch, { passive: true })
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('touchstart', touch)
    }
  }, [])

  if (!visible) return null

  const status = progress < 26 ? 'INITIALIZING SYSTEMS' : progress < 51 ? 'CALIBRATING ORBIT' : progress < 86 ? 'BREACHING THE ATMOSPHERE' : progress < 100 ? 'STABILIZING WARP CORE' : 'ARRIVAL CONFIRMED'
  const restart = (isFast = false, rare = false) => { setFast(isFast); setEaster(rare); setVisible(true); setReplayKey((key) => key + 1) }

  return (
    <div className={`astra-boot ${fast ? 'astra-boot-fast' : ''}`} role="status" aria-live="polite" aria-label="Loading AstraNOVA">
      <canvas ref={canvasRef} className="astra-boot-canvas" aria-hidden="true" />
      <div className="astra-boot-nebula" aria-hidden="true" />
      <button type="button" className="astra-boot-audio" onClick={() => setMuted((value) => !value)} aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}>{muted ? 'SOUND OFF' : 'SOUND ON'}</button>
      <div className="astra-boot-content">
        <div className="astra-boot-spacecraft" aria-hidden="true">
          <span className="astra-boot-cockpit" />
          <span className="astra-boot-wing astra-boot-wing-left" />
          <span className="astra-boot-wing astra-boot-wing-right" />
          <span className="astra-boot-engine astra-boot-engine-left" />
          <span className="astra-boot-engine astra-boot-engine-right" />
          <span className="astra-boot-trail" />
        </div>
        <div className="astra-boot-brand">ASTRA<span>NOVA</span></div>
        <div className="astra-boot-title">{message[0]}<b>|</b></div>
        <p>{message[1]}</p>
        <div className="astra-boot-progress"><span style={{ transform: `translateX(${progress - 100}%)` }} /></div>
        <div className="astra-boot-status"><strong>{Math.round(progress)}%</strong><span>{status}</span></div>
        <div className="astra-boot-actions">
          <button type="button" onClick={() => restart(false, false)}>REPLAY FULL LAUNCH (5S)</button>
          <button type="button" onClick={() => restart(true, false)}>TEST FAST TRANSITION (1.2S)</button>
          <button type="button" onClick={() => restart(false, true)}>TRIGGER RARE EASTER EGG</button>
        </div>
      </div>
    </div>
  )
}