'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = `
  attribute float size; 
  attribute float phase; 
  varying float vPhase; 
  uniform float time;
  void main() { 
    vPhase = phase; 
    vec3 pos = position;
    // Subtle vertex wave motion
    pos.x += sin(time * 0.5 + phase) * 0.1;
    pos.y += cos(time * 0.4 + phase) * 0.1;
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0); 
    gl_PointSize = size * (300.0 / -mvPosition.z); 
    gl_Position = projectionMatrix * mvPosition; 
  }
`

const fragmentShader = `
  uniform float time; 
  varying float vPhase; 
  
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } 
  float noise(vec2 p) { 
    vec2 i = floor(p), f = fract(p); 
    f = f * f * (3.0 - 2.0 * f); 
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); 
  } 
  float fbm(vec2 p) { 
    float v = 0.0, a = 0.5; 
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; } 
    return v; 
  } 

  void main() { 
    vec2 uv = gl_PointCoord - 0.5; 
    float d = length(uv); 
    if (d > 0.5) discard; 
    
    float glow = smoothstep(0.5, 0.0, d); 
    float n = fbm(gl_FragCoord.xy * 0.006 + time * 0.015); 
    
    // Hyper-advanced AstraNOVA color palette (Deep Indigo -> Electric Cyan -> Hyper-Violet)
    vec3 c = mix(vec3(0.02, 0.01, 0.12), vec3(0.0, 0.95, 1.0), n); 
    c = mix(c, vec3(0.5, 0.0, 1.0), smoothstep(0.4, 0.85, n)); 
    
    // Twinkling star effect based on phase and time
    float twinkle = sin(time * 3.0 + vPhase) * 0.25 + 0.75;
    
    gl_FragColor = vec4(c, glow * 0.85 * twinkle); 
}
`

export function NebulaBackground() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100)
    camera.position.z = 12

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setClearColor(0x010105, 0)
    
    // Ensure canvas fills the mount wrapper cleanly
    renderer.domElement.style.cssText = 'position: absolute; top: 0; left: 0; width: 100%; height: 100%; display: block; pointer-events: none;'
    mount.appendChild(renderer.domElement)

    const mobile = window.matchMedia('(max-width: 767px)').matches
    const count = mobile ? 6500 : 13000
    
    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.55) * 20
      const a = Math.random() * Math.PI * 2
      positions[i * 3] = Math.cos(a) * r
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14
      sizes[i] = Math.random() * 2.5 + 0.5
      phases[i] = Math.random() * Math.PI * 2
    }

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1))
    geometry.setAttribute('phase', new THREE.BufferAttribute(phases, 1))

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        time: { value: 0 },
        pointer: { value: new THREE.Vector2() }
      },
      vertexShader,
      fragmentShader
    })

    const field = new THREE.Points(geometry, material)
    scene.add(field)

    let width = 0, height = 0, frame = 0, px = 0, py = 0, targetPx = 0, targetPy = 0

    const resize = () => {
      width = mount.clientWidth || window.innerWidth
      height = mount.clientHeight || window.innerHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }

    const move = (e: PointerEvent) => {
      targetPx = (e.clientX / window.innerWidth) - 0.5
      targetPy = (e.clientY / window.innerHeight) - 0.5
    }

    const animate = (t: number) => {
      // Smooth inertial damping for mouse movement
      px += (targetPx - px) * 0.05
      py += (targetPy - py) * 0.05

      material.uniforms.time.value = t * 0.001
      material.uniforms.pointer.value.set(px, py)
      
      field.rotation.y = t * 0.000015
      field.rotation.x = py * 0.03
      field.position.x += (px * 0.28 - field.position.x) * 0.02
      field.position.y += (-py * 0.2 - field.position.y) * 0.02

      renderer.render(scene, camera)
      frame = requestAnimationFrame(animate)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    frame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement)
      }
    }
  }, [])

  return (
    <div 
      ref={mountRef} 
      aria-hidden="true" 
      className="nebula-background" 
      style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: -1, overflow: 'hidden' }} 
    />
  )
}