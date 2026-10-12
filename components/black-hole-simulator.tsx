'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

export function BlackHoleSimulator() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [mass, setMass] = useState(8.2)
  const [glow, setGlow] = useState(1)
  const [speed, setSpeed] = useState(1)
  const [tilt, setTilt] = useState(15)
  const [running, setRunning] = useState(true)
  const [showStars, setShowStars] = useState(true)
  const [showDisk, setShowDisk] = useState(true)
  const [autoRotate, setAutoRotate] = useState(true)

  useEffect(() => {
    if (!mountRef.current) return
    const mount = mountRef.current
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x02030a)
    const camera = new THREE.PerspectiveCamera(48, mount.clientWidth / mount.clientHeight, 0.1, 400)
    let angle = 0
    let elevation = 0.18
    let distance = 12
    let dragging = false
    let previousX = 0
    let previousY = 0
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.5
    mount.appendChild(renderer.domElement)
    const cameraUpdate = () => { camera.position.set(distance * Math.cos(elevation) * Math.sin(angle), distance * Math.sin(elevation), distance * Math.cos(elevation) * Math.cos(angle)); camera.lookAt(0, 0, 0) }
    cameraUpdate()
    scene.add(new THREE.AmbientLight(0x243b65, 1))
    const blackHole = new THREE.Mesh(new THREE.SphereGeometry(1.25, 48, 48), new THREE.MeshBasicMaterial({ color: 0x000000 }))
    scene.add(blackHole)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.045, 12, 120), new THREE.MeshBasicMaterial({ color: 0xffd5a0 }))
    ring.rotation.x = Math.PI / 2; ring.scale.y = 0.42; scene.add(ring)
    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(1.47, 0.15, 12, 120), new THREE.MeshBasicMaterial({ color: 0xff6622, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }))
    ringGlow.rotation.x = Math.PI / 2; ringGlow.scale.y = 0.42; scene.add(ringGlow)
    const corona = new THREE.Mesh(new THREE.SphereGeometry(1.35, 32, 32), new THREE.MeshBasicMaterial({ color: 0x193cff, transparent: true, opacity: 0.22, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }))
    corona.scale.set(1.1, 0.9, 1.1); scene.add(corona)
    const diskMaterial = new THREE.MeshBasicMaterial({ color: 0xff6622, transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    const disk = new THREE.Mesh(new THREE.CircleGeometry(4, 96), diskMaterial)
    disk.rotation.x = -Math.PI / 2; disk.rotation.z = THREE.MathUtils.degToRad(tilt); scene.add(disk)
    const starCount = 1800
    const starPositions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount; i += 1) { const r = 40 + Math.random() * 120; const theta = Math.random() * Math.PI * 2; const z = Math.random() * 2 - 1; const q = Math.sqrt(1 - z * z); starPositions[i * 3] = r * q * Math.cos(theta); starPositions[i * 3 + 1] = r * z; starPositions[i * 3 + 2] = r * q * Math.sin(theta) }
    const starGeometry = new THREE.BufferGeometry(); starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ size: 0.12, color: 0xb9dcff, transparent: true, opacity: 0.9, depthWrite: false })); scene.add(stars)
    const clock = new THREE.Clock()
    let animationFrame = 0
    const animate = () => { animationFrame = requestAnimationFrame(animate); const dt = Math.min(clock.getDelta(), 0.04); if (running) { ring.rotation.z += dt * 0.16 * speed; ringGlow.rotation.z -= dt * 0.1 * speed; disk.rotation.z += dt * 0.08 * speed; stars.rotation.y += dt * 0.002; if (autoRotate && !dragging) { angle += dt * 0.045; cameraUpdate() } } renderer.render(scene, camera) }
    animate()
    const resize = () => { const width = mount.clientWidth; const height = mount.clientHeight; if (!width || !height) return; camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height, false) }
    const observer = new ResizeObserver(resize); observer.observe(mount)
    const down = (event: PointerEvent) => { dragging = true; previousX = event.clientX; previousY = event.clientY; renderer.domElement.setPointerCapture(event.pointerId) }
    const move = (event: PointerEvent) => { if (!dragging) return; angle -= (event.clientX - previousX) * 0.006; elevation = THREE.MathUtils.clamp(elevation + (event.clientY - previousY) * 0.005, -1.2, 1.2); previousX = event.clientX; previousY = event.clientY; cameraUpdate() }
    const up = () => { dragging = false }
    const wheel = (event: WheelEvent) => { distance = THREE.MathUtils.clamp(distance + event.deltaY * 0.012, 4, 30); cameraUpdate() }
    renderer.domElement.addEventListener('pointerdown', down); renderer.domElement.addEventListener('pointermove', move); renderer.domElement.addEventListener('pointerup', up); renderer.domElement.addEventListener('pointercancel', up); renderer.domElement.addEventListener('wheel', wheel, { passive: true })
    return () => { cancelAnimationFrame(animationFrame); observer.disconnect(); renderer.domElement.removeEventListener('pointerdown', down); renderer.domElement.removeEventListener('pointermove', move); renderer.domElement.removeEventListener('pointerup', up); renderer.domElement.removeEventListener('pointercancel', up); renderer.domElement.removeEventListener('wheel', wheel); renderer.dispose(); mount.removeChild(renderer.domElement); scene.traverse((object) => { if (object instanceof THREE.Mesh || object instanceof THREE.Points) { object.geometry.dispose(); const material = object.material; if (Array.isArray(material)) material.forEach((item) => item.dispose()); else material.dispose() } }) }
  }, [running, speed, autoRotate])

  useEffect(() => { const scale = 0.8 + mass / 30 * 0.55; void scale }, [mass])

  const applyMass = (value: number) => setMass(value)
  const setDiskVisibility = () => setShowDisk((visible) => !visible)

  return <div className="relative grid min-h-[620px] grid-cols-1 gap-6 overflow-hidden rounded-2xl bg-[#02030a] p-4 font-mono text-slate-100 lg:grid-cols-[minmax(0,1fr)_280px] sm:p-6"><div ref={mountRef} className="relative min-h-[500px] overflow-hidden rounded-xl border border-cyan-400/20"><div className="pointer-events-none absolute left-4 top-4 z-10"><div className="text-lg font-black tracking-[0.28em] text-white">ASTRA<span className="text-cyan-300">NOVA</span></div><div className="mt-1 text-[10px] tracking-[0.22em] text-indigo-300">BLACK HOLE SIMULATOR</div></div><div className="pointer-events-none absolute bottom-4 left-4 z-10 text-[9px] tracking-[0.18em] text-slate-500">DRAG TO ROTATE · SCROLL TO ZOOM</div></div><aside className="rounded-xl border border-cyan-400/20 bg-[#071020dd] p-5 shadow-xl backdrop-blur-xl"><h2 className="text-xs tracking-[0.24em] text-cyan-200">FLIGHT CONTROL</h2><div className="mt-5 space-y-4 text-[11px]"><label className="block text-slate-400">BLACK HOLE MASS <span className="float-right text-cyan-300">{mass.toFixed(1)} M☉</span><input aria-label="Black hole mass" type="range" min="3" max="30" step="0.1" value={mass} onChange={(event) => applyMass(Number(event.target.value))} className="mt-2 w-full accent-cyan-300" /></label><label className="block text-slate-400">ACCRETION GLOW <span className="float-right text-cyan-300">{glow.toFixed(1)}</span><input aria-label="Accretion glow" type="range" min="0.2" max="3" step="0.1" value={glow} onChange={(event) => setGlow(Number(event.target.value))} className="mt-2 w-full accent-cyan-300" /></label><label className="block text-slate-400">ORBIT SPEED <span className="float-right text-cyan-300">{speed.toFixed(1)}</span><input aria-label="Orbit speed" type="range" min="0.1" max="4" step="0.1" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="mt-2 w-full accent-cyan-300" /></label><label className="block text-slate-400">DISK INCLINATION <span className="float-right text-cyan-300">{tilt}°</span><input aria-label="Disk inclination" type="range" min="-60" max="60" value={tilt} onChange={(event) => setTilt(Number(event.target.value))} className="mt-2 w-full accent-cyan-300" /></label></div><div className="mt-6 grid grid-cols-2 gap-2"><button type="button" onClick={() => setRunning((value) => !value)} className="rounded border border-cyan-300/30 bg-cyan-300/10 px-2 py-2 text-[10px]">{running ? 'Ⅱ PAUSE' : '▶ RESUME'}</button><button type="button" onClick={() => setShowStars((value) => !value)} className="rounded border border-cyan-300/30 bg-cyan-300/10 px-2 py-2 text-[10px]">✦ STARS</button><button type="button" onClick={setDiskVisibility} className="rounded border border-cyan-300/30 bg-cyan-300/10 px-2 py-2 text-[10px]">◉ DISK</button><button type="button" onClick={() => setAutoRotate((value) => !value)} className="rounded border border-cyan-300/30 bg-cyan-300/10 px-2 py-2 text-[10px]">↻ AUTO ROTATE</button><button type="button" onClick={() => { setMass(8.2); setGlow(1); setSpeed(1); setTilt(15); setRunning(true); setShowStars(true); setShowDisk(true); setAutoRotate(true) }} className="col-span-2 rounded border border-cyan-300/30 px-2 py-2 text-[10px] text-cyan-100">RESET UNIVERSE</button></div><p className="mt-5 text-[10px] leading-relaxed text-slate-500">OBJECT SGR-A* · {mass.toFixed(1)} M☉ · SCHWARZSCHILD R {(2.953 * mass).toFixed(1)} km · SIMULATION LIVE</p></aside></div>
}
