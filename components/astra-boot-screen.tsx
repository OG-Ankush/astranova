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
    let pointer = { x: 0, y: 0 }
    const stars = Array.from({ length: 260 }, (_, index) => ({ x: (index * 47) % 1, y: (index * 83) % 1, size: 0.4 + (index % 4) * 0.35, phase: index * 0.37 }))
    const dust: { x: number; y: number; life: number; color: string }[] = []
    const resize = () => { const ratio = Math.min(window.devicePixelRatio || 1, 1.5); width = window.innerWidth; height = window.innerHeight; canvas.width = width * ratio; canvas.height = height * ratio; canvas.style.width = `${width}px`; canvas.style.height = `${height}px`; ctx.setTransform(ratio, 0, 0, ratio, 0, 0) }
    const move = (event: PointerEvent) => { pointer = { x: event.clientX, y: event.clientY }; for (let i = 0; i < 3; i++) dust.push({ x: event.clientX + (Math.random() - .5) * 12, y: event.clientY + (Math.random() - .5) * 12, life: 1, color: i % 2 ? '#ff007f' : '#00f5ff' }) }
    const draw = (time: number) => { ctx.clearRect(0, 0, width, height); const driftX = (pointer.x / Math.max(width, 1) - .5) * 18; const driftY = (pointer.y / Math.max(height, 1) - .5) * 12; stars.forEach((star) => { const x = star.x * width + driftX; const y = star.y * height + driftY; const alpha = .25 + (Math.sin(time * .002 + star.phase) + 1) * .3; ctx.fillStyle = `rgba(255,255,255,${alpha})`; ctx.beginPath(); ctx.arc(x, y, star.size, 0, Math.PI * 2); ctx.fill() }); dust.forEach((particle) => { particle.life -= .035; if (particle.life <= 0) return; ctx.fillStyle = particle.color; ctx.globalAlpha = particle.life; ctx.shadowBlur = 12; ctx.shadowColor = particle.color; const radius = Math.max(0, 2.2 * particle.life); if (radius > 0) { ctx.beginPath(); ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2); ctx.fill() } }); ctx.globalAlpha = 1; ctx.shadowBlur = 0; for (let i = dust.length - 1; i >= 0; i--) if (dust[i].life <= 0) dust.splice(i, 1); raf = requestAnimationFrame(draw) }
    resize(); window.addEventListener('resize', resize, { passive: true }); window.addEventListener('pointermove', move, { passive: true }); raf = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move) }
  }, [])

  if (!visible) return null
  const status = progress < 26 ? 'INITIALIZING SYSTEMS' : progress < 51 ? 'CALIBRATING ORBIT' : progress < 86 ? 'BREACHING THE ATMOSPHERE' : progress < 100 ? 'STABILIZING WARP CORE' : 'ARRIVAL CONFIRMED'
  const restart = (isFast = false, rare = false) => { setFast(isFast); setEaster(rare); setVisible(true); setReplayKey((key) => key + 1) }
  return <div className={`astra-boot ${fast ? 'astra-boot-fast' : ''}`} role="status" aria-live="polite" aria-label="Loading AstraNOVA">
    <canvas ref={canvasRef} className="astra-boot-canvas" aria-hidden="true" />
    <div className="astra-boot-nebula" aria-hidden="true" />
    <button type="button" className="astra-boot-audio" onClick={() => setMuted((value) => !value)} aria-label={muted ? 'Unmute ambient audio' : 'Mute ambient audio'}>{muted ? 'SOUND OFF' : 'SOUND ON'}</button>
    <div className="astra-boot-content">
      <div className="astra-boot-spacecraft" aria-hidden="true"><span className="astra-boot-cockpit" /><span className="astra-boot-wing astra-boot-wing-left" /><span className="astra-boot-wing astra-boot-wing-right" /><span className="astra-boot-engine astra-boot-engine-left" /><span className="astra-boot-engine astra-boot-engine-right" /><span className="astra-boot-trail" /></div>
      <div className="astra-boot-brand">ASTRA<span>NOVA</span></div>
      <div className="astra-boot-title">{message[0]}<b>|</b></div><p>{message[1]}</p>
      <div className="astra-boot-progress"><span style={{ transform: `translateX(${progress - 100}%)` }} /></div>
      <div className="astra-boot-status"><strong>{Math.round(progress)}%</strong><span>{status}</span></div>
      <div className="astra-boot-actions"><button type="button" onClick={() => restart(false, false)}>REPLAY FULL LAUNCH (5S)</button><button type="button" onClick={() => restart(true, false)}>TEST FAST TRANSITION (1.2S)</button><button type="button" onClick={() => restart(false, true)}>TRIGGER RARE EASTER EGG</button></div>
    </div>
  </div>
}
