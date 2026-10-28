'use client'

import { useEffect, useRef } from 'react'

export function CosmicPointerEngine() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d', { alpha: true })
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!canvas || !context || !finePointer || reducedMotion) return

    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number; life: number; maxLife: number; color: string }> = []
    let frame = 0
    let width = 0
    let height = 0
    let lastMove = 0
    let dirty = false
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const colors = ['#00f2fe', '#7f00ff', '#ffffff', '#ffd16b']
    const emit = (x: number, y: number, count: number, burst = false) => {
      for (let index = 0; index < count && particles.length < 90; index += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = burst ? Math.random() * 4 + 1 : Math.random() * 1.4 + 0.2
        const life = burst ? 32 : 20
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: Math.random() * 2.2 + 0.8, life, maxLife: life, color: colors[Math.floor(Math.random() * colors.length)] })
      }
      dirty = particles.length > 0
    }
    const move = (event: PointerEvent) => {
      const now = performance.now()
      if (now - lastMove < 24) return
      lastMove = now
      emit(event.clientX, event.clientY, 1)
    }
    const burst = (event: MouseEvent) => emit(event.clientX, event.clientY, 12, true)
    const draw = () => {
      frame = requestAnimationFrame(draw)
      if (!dirty) return
      context.clearRect(0, 0, width, height)
      context.globalCompositeOperation = 'lighter'
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index]
        particle.x += particle.vx; particle.y += particle.vy; particle.vx *= 0.96; particle.vy *= 0.96; particle.life -= 1
        if (particle.life <= 0) { particles.splice(index, 1); continue }
        const progress = particle.life / particle.maxLife
        context.globalAlpha = progress * 0.8; context.fillStyle = particle.color
        context.beginPath(); context.arc(particle.x, particle.y, Math.max(0.2, particle.size * progress), 0, Math.PI * 2); context.fill()
      }
      context.globalCompositeOperation = 'source-over'; context.globalAlpha = 1
      dirty = particles.length > 0
    }
    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('click', burst, { passive: true })
    frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move); window.removeEventListener('click', burst) }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="cosmic-pointer-canvas" />
}
