'use client'

import { useEffect, useRef } from 'react'

export function CosmicPointerEngine() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number; life: number; maxLife: number; color: string }> = []
    let frame = 0
    let width = 0
    let height = 0
    let lastMove = 0
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * ratio)
      canvas.height = Math.floor(height * ratio)
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
    }

    const cosmicColors = ['#00f2fe', '#7f00ff', '#ffffff', '#ffd16b', '#0099ff']

    const emit = (x: number, y: number, count: number, burst = false) => {
      if (reducedMotion.matches) return
      for (let index = 0; index < count && particles.length < 220; index += 1) {
        const angle = Math.random() * Math.PI * 2
        const speed = burst ? Math.random() * 5 + 1.5 : Math.random() * 1.8 + 0.2
        const life = burst ? 45 : 28
        const color = cosmicColors[Math.floor(Math.random() * cosmicColors.length)]
        particles.push({ 
          x, 
          y, 
          vx: Math.cos(angle) * speed, 
          vy: Math.sin(angle) * speed, 
          size: Math.random() * 3.2 + 1.0, 
          life, 
          maxLife: life, 
          color 
        })
      }
    }

    const move = (event: PointerEvent) => {
      const now = performance.now()
      if (now - lastMove < 16) return // Smoother 60FPS emission rate
      lastMove = now
      emit(event.clientX, event.clientY, 2)
    }

    const burstEvent = (event: MouseEvent) => emit(event.clientX, event.clientY, 30, true)
    const touchEvent = (event: TouchEvent) => { 
      const point = event.touches[0]; 
      if (point) emit(point.clientX, point.clientY, 18, true) 
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      
      // Additive blending for blazing bright neon glow effect
      context.globalCompositeOperation = 'lighter'

      for (let index = particles.length - 1; index >= 0; index -= 1) {
        const particle = particles[index]
        particle.x += particle.vx
        particle.y += particle.vy
        particle.vx *= 0.96
        particle.vy *= 0.96
        particle.life -= 1

        if (particle.life <= 0) { 
          particles.splice(index, 1)
          continue 
        }

        const progress = particle.life / particle.maxLife
        context.globalAlpha = progress * 0.95
        context.fillStyle = particle.color
        context.shadowBlur = 14
        context.shadowColor = particle.color
        
        context.beginPath()
        context.arc(particle.x, particle.y, Math.max(0.2, particle.size * progress), 0, Math.PI * 2)
        context.fill()
      }

      context.globalCompositeOperation = 'source-over'
      context.globalAlpha = 1
      context.shadowBlur = 0
      frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('click', burstEvent)
    window.addEventListener('touchstart', touchEvent, { passive: true })
    frame = requestAnimationFrame(draw)

    return () => { 
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('click', burstEvent)
      window.removeEventListener('touchstart', touchEvent) 
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="cosmic-pointer-canvas" />
}