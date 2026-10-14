'use client'

import { useEffect, useRef } from 'react'

export function CosmicPointerEngine() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number; life: number; color: string }> = []
    let frame = 0
    let width = 0
    let height = 0
    let lastMove = 0
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    const emit = (x: number, y: number, count: number, burst = false) => {
      if (reducedMotion.matches) return
      for (let index = 0; index < count && particles.length < 140; index += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = burst ? Math.random() * 3.5 + 1 : Math.random() * 1.2
        particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, size: Math.random() * 2.5 + 0.8, life: burst ? 34 : 22, color: Math.random() > 0.5 ? '#00f2fe' : '#9d4edd' })
      }
    }
    const move = (event: PointerEvent) => {
      const now = performance.now()
      if (now - lastMove < 32) return
      lastMove = now
      emit(event.clientX, event.clientY, 1)
    }
    const burst = (event: MouseEvent) => emit(event.clientX, event.clientY, 18, true)
    const touch = (event: TouchEvent) => { const point = event.touches[0]; if (point) emit(point.clientX, point.clientY, 10, true) }
    const draw = () => {
      context.clearRect(0, 0, width, height)
      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index]
        particle.x += particle.vx; particle.y += particle.vy; particle.vx *= 0.97; particle.vy *= 0.97; particle.life -= 1
        if (particle.life <= 0) { particles.splice(index, 1); continue }
        context.globalAlpha = particle.life / 34
        context.fillStyle = particle.color
        context.shadowBlur = 8; context.shadowColor = particle.color
        context.beginPath(); context.arc(particle.x, particle.y, Math.max(0.1, particle.size * particle.life / 34), 0, Math.PI * 2); context.fill()
      }
      context.globalAlpha = 1; context.shadowBlur = 0
      frame = requestAnimationFrame(draw)
    }
    resize(); window.addEventListener('resize', resize); window.addEventListener('pointermove', move, { passive: true }); window.addEventListener('click', burst); window.addEventListener('touchstart', touch, { passive: true }); frame = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('pointermove', move); window.removeEventListener('click', burst); window.removeEventListener('touchstart', touch) }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="cosmic-pointer-canvas" />
}
