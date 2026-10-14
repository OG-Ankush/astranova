'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

type Step = { title: string; description: string; size: string }
const steps: Step[] = [
  { title: 'Planet Earth', description: 'Our home planet featuring authentic NASA daymap texture, specular ocean reflections, and soft Fresnel atmospheric glow.', size: '12,742 Kilometers' },
  { title: 'The Solar System', description: 'All 8 planets orbiting on visible tracks around a brilliant central Sun with animated corona layers.', size: '287 Billion Kilometers' },
  { title: 'Milky Way Galaxy', description: 'Four spiral arms of stellar particles surrounding a luminous galactic core.', size: '100,000 Light-Years' },
  { title: 'Observable Universe', description: 'A responsive cosmic web of superclusters, nodes, and deep voids.', size: '93 Billion Light-Years' },
]

const planetData = [
  [0.2, 3.5, 0x888888, false], // Mercury
  [0.35, 5.2, 0xe3bb76, false], // Venus
  [0.38, 7.2, 0x00f2fe, false], // Earth
  [0.28, 9.5, 0xcc4422, false], // Mars
  [0.90, 13.0, 0xd8ca9d, false], // Jupiter
  [0.70, 17.0, 0xe0c889, true],  // Saturn (with rings)
  [0.48, 20.5, 0x77ddff, false], // Uranus
  [0.45, 23.8, 0x3366ff, false]  // Neptune
] as const

export function CosmicScaleSimulator() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const stepRef = useRef(0)
  const setDistanceRef = useRef<((d: number) => void) | null>(null)

  useEffect(() => { 
    stepRef.current = step
    const defaultDistances = [12, 22, 20, 26]
    if (setDistanceRef.current) {
      setDistanceRef.current(defaultDistances[step])
    }
  }, [step])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, .1, 1000)
    camera.position.set(0, 1, 12)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'
    mount.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight(0x405070, 1.4); scene.add(ambient)
    const sunLight = new THREE.PointLight(0xfffaed, 4.5, 300); scene.add(sunLight)
    
    const groups = Array.from({ length: 4 }, () => new THREE.Group()); 
    groups.forEach(group => scene.add(group))
    
    const disposable: THREE.Object3D[] = []
    const add = <T extends THREE.Object3D>(object: T, group: THREE.Group) => { group.add(object); disposable.push(object); return object }

    const textureLoader = new THREE.TextureLoader()
    const earthMapUrl = 'https://upload.wikimedia.org/wikipedia/commons/c/c3/Solarsystemscope_texture_2k_earth_daymap.jpg'
    const earthCloudsUrl = 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Solarsystemscope_texture_2k_earth_clouds.jpg'
    const sunMapUrl = 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Solarsystemscope_texture_2k_sun.jpg'

    // --- 1. EARTH LAYER ---
    const earthMat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.1 })
    textureLoader.load(earthMapUrl, (tex) => { earthMat.map = tex; earthMat.needsUpdate = true })
    const earth = add(new THREE.Mesh(new THREE.SphereGeometry(4, 64, 64), earthMat), groups[0])
    earth.rotation.z = .41

    // Soft Fresnel Atmosphere Shader (Replaces the hard-edged ring)
    const atmosphereMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.55 - dot(vNormal, vec3(0, 0, 1.0)), 2.5);
          gl_FragColor = vec4(0.0, 0.95, 1.0, 1.0) * intensity * 1.8;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false
    })
    add(new THREE.Mesh(new THREE.SphereGeometry(4.35, 64, 64), atmosphereMat), groups[0])
    
    // Clouds
    const cloudMat = new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending })
    textureLoader.load(earthCloudsUrl, (tex) => { cloudMat.map = tex; cloudMat.needsUpdate = true })
    const clouds = add(new THREE.Mesh(new THREE.SphereGeometry(4.15, 64, 64), cloudMat), groups[0])

    // --- 2. SOLAR SYSTEM LAYER ---
    const sunMat = new THREE.MeshBasicMaterial()
    textureLoader.load(sunMapUrl, (tex) => { sunMat.map = tex; sunMat.needsUpdate = true })
    const sun = add(new THREE.Mesh(new THREE.SphereGeometry(2.4, 64, 64), sunMat), groups[1])
    
    const coronaMesh1 = add(new THREE.Mesh(new THREE.SphereGeometry(2.8, 32, 32), new THREE.MeshBasicMaterial({ color: 0xff5500, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending })), groups[1])
    const coronaMesh2 = add(new THREE.Mesh(new THREE.SphereGeometry(3.3, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffaa00, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending })), groups[1])

    const planetMeshes: { mesh: THREE.Mesh; dist: number; speed: number; angle: number }[] = []
    
    planetData.forEach(([size, distance, color, hasRing], index) => { 
      const pts = []
      for (let i = 0; i <= 128; i++) {
        const th = (i / 128) * Math.PI * 2
        pts.push(new THREE.Vector3(Math.cos(th) * distance, 0, Math.sin(th) * distance))
      }
      const orbitLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12 }))
      groups[1].add(orbitLine)
      disposable.push(orbitLine)

      const planetMesh = new THREE.Mesh(new THREE.SphereGeometry(size, 32, 32), new THREE.MeshStandardMaterial({ color, roughness: 0.6 }))
      
      if (hasRing) {
        const ringGeo = new THREE.RingGeometry(size * 1.4, size * 2.2, 32)
        const ringMat = new THREE.MeshBasicMaterial({ color: 0xc2b180, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
        const ringMesh = new THREE.Mesh(ringGeo, ringMat)
        ringMesh.rotation.x = Math.PI / 2.2
        planetMesh.add(ringMesh)
      }

      groups[1].add(planetMesh)
      planetMeshes.push({ mesh: planetMesh, dist: distance, speed: 0.015 / (index + 1), angle: Math.random() * Math.PI * 2 })
    })

    // --- 3 & 4. MILKY WAY & UNIVERSE LAYERS ---
    const createParticles = (count: number, radius: number, spread: number, colors: [number, number] = [0x9eeaff, 0x7f00ff]) => { 
      const positions = new Float32Array(count * 3); 
      const colorArray = new Float32Array(count * 3); 
      const c1 = new THREE.Color(colors[0]), c2 = new THREE.Color(colors[1]); 
      for (let i = 0; i < count; i++) { 
        const arm = i % 4, r = Math.pow(Math.random(), .62) * radius, a = arm * Math.PI / 2 + r * .32 + (Math.random() - .5) * .35; 
        positions.set([Math.cos(a) * r + (Math.random() - .5) * spread, (Math.random() - .5) * spread * .5, Math.sin(a) * r + (Math.random() - .5) * spread], i * 3); 
        const c = c1.clone().lerp(c2, r / radius); 
        colorArray.set([c.r, c.g, c.b], i * 3) 
      } 
      const geo = new THREE.BufferGeometry(); 
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); 
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colorArray, 3)); 
      const points = new THREE.Points(geo, new THREE.PointsMaterial({ size: .045, vertexColors: true, transparent: true, opacity: .86, blending: THREE.AdditiveBlending, depthWrite: false })); 
      disposable.push(points); 
      return points 
    }

    groups[2].add(createParticles(12000, 24, 1.8, [0xfff3bb, 0x00f2fe]))
    groups[3].add(createParticles(7000, 40, 28, [0x00f2fe, 0x7f00ff]))
    const background = createParticles(1000, 50, 45, [0xffffff, 0x6688ff]); scene.add(background)
    groups.forEach((group, index) => { group.visible = index === 0 })

    let angle = 0; let elevation = .16; let distance = 12; let dragging = false; let lastX = 0; let lastY = 0; 
    const pointers = new Map<number, { x: number; y: number }>(); let pinch = 0

    const updateCamera = () => { 
      camera.position.set(Math.sin(angle) * Math.cos(elevation) * distance, Math.sin(elevation) * distance, Math.cos(angle) * Math.cos(elevation) * distance); 
      camera.lookAt(0, 0, 0) 
    }

    setDistanceRef.current = (d: number) => { distance = d; updateCamera(); }

    const down = (e: PointerEvent) => { 
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); 
      if (pointers.size === 2) { 
        const p = [...pointers.values()]; 
        pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); 
        dragging = false 
      } else { 
        dragging = true; lastX = e.clientX; lastY = e.clientY 
      } 
      renderer.domElement.setPointerCapture(e.pointerId) 
    }

    const move = (e: PointerEvent) => { 
      if (!pointers.has(e.pointerId)) return; 
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); 
      if (pointers.size === 2) { 
        const p = [...pointers.values()]; 
        const next = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); 
        distance = THREE.MathUtils.clamp(distance - (next - pinch) * .02, 4, 60); 
        pinch = next; updateCamera(); return 
      } 
      if (dragging) { 
        angle -= (e.clientX - lastX) * .006; 
        elevation = THREE.MathUtils.clamp(elevation + (e.clientY - lastY) * .005, -1.3, 1.3); 
        lastX = e.clientX; lastY = e.clientY; updateCamera() 
      } 
    }

    const up = (e: PointerEvent) => { pointers.delete(e.pointerId); dragging = false; pinch = 0 }
    const wheel = (e: WheelEvent) => { distance = THREE.MathUtils.clamp(distance + e.deltaY * .012, 4, 60); updateCamera() }

    renderer.domElement.addEventListener('pointerdown', down)
    renderer.domElement.addEventListener('pointermove', move)
    renderer.domElement.addEventListener('pointerup', up)
    renderer.domElement.addEventListener('pointercancel', up)
    renderer.domElement.addEventListener('wheel', wheel, { passive: true })

    let frame = 0, resizeFrame = 0, lastTime = 0
    const resize = () => { 
      cancelAnimationFrame(resizeFrame); 
      resizeFrame = requestAnimationFrame(() => { 
        const w = Math.floor(mount.clientWidth), h = Math.floor(mount.clientHeight); 
        if (!w || !h) return; 
        camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h, false) 
      }) 
    }

    const animate = (time: number) => { 
      const dt = Math.min((time - lastTime) / 1000, .05); 
      lastTime = time; 
      const active = stepRef.current; 
      groups.forEach((group, index) => { group.visible = index === active }); 
      
      if (active === 0) {
        earth.rotation.y += dt * 0.1;
        clouds.rotation.y += dt * 0.13;
      } else if (active === 1) {
        sun.rotation.y += dt * 0.15;
        const pulse = 1 + Math.sin(time * 0.004) * 0.03;
        coronaMesh1.scale.set(pulse, pulse, pulse);
        const pulse2 = 1 + Math.cos(time * 0.003) * 0.04;
        coronaMesh2.scale.set(pulse2, pulse2, pulse2);

        planetMeshes.forEach(p => {
          p.angle += p.speed;
          p.mesh.position.x = Math.cos(p.angle) * p.dist;
          p.mesh.position.z = Math.sin(p.angle) * p.dist;
          p.mesh.rotation.y += dt * 0.5;
        });
      } else if (active === 2) {
        groups[2].rotation.y += dt * 0.06;
      } else if (active === 3) {
        groups[3].rotation.y += dt * 0.025;
      }

      background.rotation.y += dt * .002; 
      renderer.render(scene, camera); 
      frame = requestAnimationFrame(animate) 
    }

    updateCamera(); resize(); window.addEventListener('resize', resize); frame = requestAnimationFrame(animate)

    return () => { 
      cancelAnimationFrame(frame); cancelAnimationFrame(resizeFrame); window.removeEventListener('resize', resize); 
      renderer.domElement.removeEventListener('pointerdown', down); renderer.domElement.removeEventListener('pointermove', move); 
      renderer.domElement.removeEventListener('pointerup', up); renderer.domElement.removeEventListener('pointercancel', up); 
      renderer.domElement.removeEventListener('wheel', wheel); 
      disposable.forEach(object => { 
        object.traverse(child => { 
          const mesh = child as THREE.Mesh; 
          if (mesh.geometry) mesh.geometry.dispose(); 
          const materials = mesh.material as THREE.Material | THREE.Material[] | undefined; 
          if (Array.isArray(materials)) materials.forEach(item => item.dispose()); else materials?.dispose() 
        }) 
      }); 
      renderer.dispose(); 
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement) 
    }
  }, [])

  const jump = (next: number) => { setStep(next); }

  return (
    <section className="mx-auto w-full max-w-5xl space-y-5 font-mono" aria-labelledby="cosmic-scale-title">
      <header className="text-center">
        <h2 id="cosmic-scale-title" className="text-2xl font-black uppercase text-white sm:text-4xl">Cosmic Scale Simulator</h2>
        <p className="mt-2 text-xs text-slate-400">A responsive journey from Earth to the observable universe.</p>
      </header>
      <div className="overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#010105] shadow-[0_0_45px_rgba(0,242,254,.12)]">
        <div ref={mountRef} className="h-[340px] w-full touch-none sm:h-[500px]" aria-label="Interactive cosmic scale visualization" />
        <nav className="flex flex-wrap justify-center gap-2 border-t border-white/10 p-3" aria-label="Cosmic scale levels">
          {steps.map((item, index) => (
            <button key={item.title} type="button" aria-label={`Show ${item.title}`} aria-current={step === index ? 'step' : undefined} onClick={() => jump(index)} className={`h-3 rounded-full transition-all ${step === index ? 'w-9 bg-cyan-300 shadow-[0_0_12px_#00f2fe]' : 'w-3 bg-white/25 hover:bg-white/60'}`} />
          ))}
        </nav>
      </div>
      <div className="rounded-2xl border border-cyan-400/20 bg-slate-950/80 p-5 text-center">
        <h3 className="text-xl font-bold text-white">{steps[step].title}</h3>
        <p className="mx-auto mt-2 max-w-2xl font-sans text-sm leading-relaxed text-slate-300">{steps[step].description}</p>
        <span className="mt-3 inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">Scale: {steps[step].size}</span>
        <div className="mt-4 flex justify-center gap-3">
          <button type="button" disabled={step === 0} onClick={() => setStep(value => value - 1)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-200 disabled:opacity-40">Zoom In</button>
          <button type="button" disabled={step === steps.length - 1} onClick={() => setStep(value => value + 1)} className="rounded-xl bg-cyan-300 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">Zoom Out</button>
        </div>
      </div>
    </section>
  )
}
export default CosmicScaleSimulator