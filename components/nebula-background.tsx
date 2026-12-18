```tsx
'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = `
  attribute float size;
  attribute float phase;

  uniform float time;

  varying float vPhase;

  void main() {
    vPhase = phase;

    vec3 pos = position;
    pos.x += sin(time * 0.35 + phase) * 0.08;
    pos.y += cos(time * 0.28 + phase) * 0.08;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float perspective = 300.0 / max(-mvPosition.z, 0.75);

    gl_PointSize = clamp(size * perspective, 0.5, 5.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = `
  precision mediump float;

  uniform float time;
  uniform vec2 pointer;

  varying float vPhase;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;

    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.0;
      a *= 0.5;
    }

    return v;
  }

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);

    if (d > 0.5) discard;

    float halo = smoothstep(0.5, 0.06, d);
    float core = smoothstep(0.18, 0.0, d);

    vec2 flow = gl_FragCoord.xy * 0.0045 + pointer * 0.35 + vec2(time * 0.012, -time * 0.008);
    float n = fbm(flow);

    vec3 deep = vec3(0.012, 0.018, 0.06);
    vec3 cyan = vec3(0.02, 0.48, 0.62);
    vec3 violet = vec3(0.26, 0.04, 0.46);

    vec3 c = mix(deep, cyan, smoothstep(0.18, 0.82, n));
    c = mix(c, violet, smoothstep(0.62, 0.95, n) * 0.55);

    float twinkle = 0.82 + sin(time * 2.1 + vPhase) * 0.18;
    float alpha = (halo * 0.13 + core * 0.09) * twinkle;

    gl_FragColor = vec4(c, alpha);
  }
`

export function NebulaBackground() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let renderer: THREE.WebGLRenderer

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    const reducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const coarsePointer =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches

    const smallScreen = window.innerWidth < 768
    const pixelRatioCap = reducedMotion || coarsePointer ? 1 : 1.15

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioCap))
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.style.cssText =
      'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;opacity:0.82;z-index:0;'
    mount.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100)
    camera.position.z = 12

    const count = reducedMotion
      ? smallScreen
        ? 1200
        : 2200
      : smallScreen
        ? 2600
        : 7000

    const positions = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const phases = new Float32Array(count)

    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 0.55) * 20
      const a = Math.random() * Math.PI * 2

      positions[i * 3] = Math.cos(a) * r
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14

      sizes[i] = Math.random() * 2.2 + 0.45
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
        pointer: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader,
      fragmentShader,
    })

    const field = new THREE.Points(geometry, material)
    scene.add(field)

    let frame = 0
    let px = 0
    let py = 0
    let targetPx = 0
    let targetPy = 0

    function renderFrame(t: number) {
      if (!reducedMotion) {
        px += (targetPx - px) * 0.045
        py += (targetPy - py) * 0.045

        material.uniforms.time.value = t * 0.001

        field.rotation.y = t * 0.000008
        field.rotation.x = py * 0.018
        field.position.x += (px * 0.16 - field.position.x) * 0.02
        field.position.y += (-py * 0.12 - field.position.y) * 0.02
      } else {
        material.uniforms.time.value = 0
      }

      material.uniforms.pointer.value.set(px, py)
      renderer.render(scene, camera)

      if (!reducedMotion) {
        frame = requestAnimationFrame(renderFrame)
      }
    }

    function resize() {
      const width = window.innerWidth
      const height = Math.max(window.innerHeight, 1)

      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)

      if (reducedMotion) {
        renderFrame(0)
      }
    }

    function move(event: PointerEvent) {
      if (reducedMotion) return

      targetPx = event.clientX / Math.max(window.innerWidth, 1) - 0.5
      targetPy = event.clientY / Math.max(window.innerHeight, 1) - 0.5
    }

    function onVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(frame)
      } else if (!reducedMotion) {
        frame = requestAnimationFrame(renderFrame)
      }
    }

    function onContextLost(event: Event) {
      event.preventDefault()
      cancelAnimationFrame(frame)
    }

    resize()
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('visibilitychange', onVisibilityChange)
    renderer.domElement.addEventListener('webglcontextlost', onContextLost)

    if (!reducedMotion) {
      frame = requestAnimationFrame(renderFrame)
    }

    return () => {
      cancelAnimationFrame(frame)

      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost)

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
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        backgroundColor: '#010105',
      }}
    >
      <div
        ref={mountRef}
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      />

      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(2, 6, 23, 0.24) 0%, rgba(2, 6, 23, 0.46) 55%, rgba(2, 6, 23, 0.72) 100%), linear-gradient(180deg, rgba(2, 6, 23, 0.18) 0%, rgba(2, 6, 23, 0.34) 55%, rgba(2, 6, 23, 0.58) 100%)',
        }}
      />
    </div>
  )
}

export default NebulaBackground
```