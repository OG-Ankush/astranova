'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

type Step = { title: string; description: string; size: string }
const steps: Step[] = [
  { title: 'Planet Earth', description: 'A blue marble with cloud detail and a luminous Rayleigh atmosphere.', size: '12,742 kilometers' },
  { title: 'The Solar System', description: 'The Sun and all eight planets moving through their orbital lanes.', size: '287 billion kilometers' },
  { title: 'Milky Way Galaxy', description: 'Four spiral arms of stellar particles surrounding a luminous galactic core.', size: '100,000 light-years' },
  { title: 'Observable Universe', description: 'A responsive cosmic web of superclusters, nodes, and deep voids.', size: '93 billion light-years' },
]
const planetData = [[.7, 3.2, 0xb5b0a8], [1.0, 4.4, 0xd5a25f], [1.15, 5.8, 0x238bd1], [0.85, 7.2, 0xc85d3d], [2.4, 10, 0xd7ad78], [2.0, 13, 0xd8bd75], [1.5, 16, 0x82d8df], [1.45, 19, 0x316bd1]] as const

export function CosmicScaleSimulator() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  const stepRef = useRef(0)
  const setDistanceRef = useRef<((d: number) => void) | null>(null)

  useEffect(() => { 
    stepRef.current = step
    // Automatically adjust default camera distance per step for perfect framing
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
    camera.position.set(0, 1, 14)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none'
    mount.appendChild(renderer.domElement)

    const ambient = new THREE.AmbientLight(0x405070, 1.4); scene.add(ambient)
    const sunLight = new THREE.PointLight(0xffc477, 5, 100); scene.add(sunLight)
    
    const groups = Array.from({ length: 4 }, () => new THREE.Group()); 
    groups.forEach(group => scene.add(group))
    
    const disposable: THREE.Object3D[] = []
    const add = <T extends THREE.Object3D>(object: T, group: THREE.Group) => { group.add(object); disposable.push(object); return object }
    const material = (color: number, opacity = 1) => new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: .05, transparent: opacity < 1, opacity })
    
    // Earth Layer
    const earth = add(new THREE.Mesh(new THREE.SphereGeometry(4, 48, 32), material(0x167bc1, .98)), groups[0])
    earth.rotation.z = .41
    add(new THREE.Mesh(new THREE.SphereGeometry(4.12, 32, 24), new THREE.MeshBasicMaterial({ color: 0x7ddcff, transparent: true, opacity: .2, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false })), groups[0])
    const clouds = add(new THREE.Mesh(new THREE.SphereGeometry(4.07, 32, 24), new THREE.MeshBasicMaterial({ color: 0xdff9ff, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false })), groups[0])
    
    // Solar System Layer
    const sun = add(new THREE.Mesh(new THREE.SphereGeometry(2.15, 40, 28), new THREE.MeshBasicMaterial({ color: 0xffa51f })), groups[1])
    const sunGlow = add(new THREE.Mesh(new THREE.SphereGeometry(2.65, 28, 20), new THREE.MeshBasicMaterial({ color: 0xff4d12, transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false })), groups[1])
    const coronaCount = 1100; const coronaPos = new Float32Array(coronaCount * 3)
    for (let i = 0; i < coronaCount; i++) { 
      const p = Math.acos(2 * Math.random() - 1), t = Math.random() * Math.PI * 2, r = 2.2 + Math.random() * .42; 
      coronaPos.set([Math.sin(p) * Math.cos(t) * r, Math.cos(p) * r, Math.sin(p) * Math.sin(t) * r], i * 3) 
    }
    const coronaGeo = new THREE.BufferGeometry(); 
    coronaGeo.setAttribute('position', new THREE.Float32BufferAttribute(coronaPos, 3)); 
    const corona = add(new THREE.Points(coronaGeo, new THREE.PointsMaterial({ color: 0xffd16b, size: .045, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })), groups[1])
    
    const planets: THREE.Mesh[] = []
    planetData.forEach(([size, distance, color], index) => { 
      const orbit = new THREE.Group(); 
      const planet = new THREE.Mesh(new THREE.SphereGeometry(size, 20, 14), material(color)); 
      planet.position.x = distance; 
      orbit.add(planet); 
      if (index === 5) { 
        const ring = new THREE.Mesh(new THREE.RingGeometry(size * 1.4, size * 2.1, 32), new THREE.MeshBasicMaterial({ color: 0xd4b574, side: THREE.DoubleSide, transparent: true, opacity: .75 })); 
        ring.rotation.x = Math.PI / 2.6; 
        planet.add(ring) 
      } 
      groups[1].add(orbit); 
      planets.push(planet); 
      disposable.push(orbit) 
    })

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

    setDistanceRef.current = (d: number) => {
      distance = d;
      updateCamera();
    }

    const down = (e: PointerEvent) => { 
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY }); 
      if (pointers.size === 2) { 
        const p = [...pointers.values()]; 
        pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); 
        dragging = false 
      } else { 
        dragging = true; 
        lastX = e.clientX; 
        lastY = e.clientY 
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
        pinch = next; 
        updateCamera(); 
        return 
      } 
      if (dragging) { 
        angle -= (e.clientX - lastX) * .006; 
        elevation = THREE.MathUtils.clamp(elevation + (e.clientY - lastY) * .005, -1.3, 1.3); 
        lastX = e.clientX; 
        lastY = e.clientY; 
        updateCamera() 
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
        camera.aspect = w / h; 
        camera.updateProjectionMatrix(); 
        renderer.setSize(w, h, false) 
      }) 
    }

    const animate = (time: number) => { 
      const dt = Math.min((time - lastTime) / 1000, .05); 
      lastTime = time; 
      const active = stepRef.current; 
      groups.forEach((group, index) => { group.visible = index === active }); 
      groups[active].rotation.y += dt * (active === 1 ? .07 : .018); 
      earth.rotation.y += dt * .03; 
      clouds.rotation.y += dt * .036; 
      corona.rotation.y += dt * .025; 
      sunGlow.scale.setScalar(1 + Math.sin(time * .003) * .04); 
      planets.forEach((planet, index) => { 
        const parent = planet.parent as THREE.Group; 
        parent.rotation.y += dt * (.12 / (index + 1)) 
      }); 
      background.rotation.y += dt * .002; 
      renderer.render(scene, camera); 
      frame = requestAnimationFrame(animate) 
    }

    updateCamera(); resize(); window.addEventListener('resize', resize); frame = requestAnimationFrame(animate)

    return () => { 
      cancelAnimationFrame(frame); 
      cancelAnimationFrame(resizeFrame); 
      window.removeEventListener('resize', resize); 
      renderer.domElement.removeEventListener('pointerdown', down); 
      renderer.domElement.removeEventListener('pointermove', move); 
      renderer.domElement.removeEventListener('pointerup', up); 
      renderer.domElement.removeEventListener('pointercancel', up); 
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