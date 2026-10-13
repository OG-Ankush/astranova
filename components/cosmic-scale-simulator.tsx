'use client'

import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

type Step = { title: string; description: string; size: string }
const steps: Step[] = [
  { title: 'Planet Earth', description: 'A blue marble wrapped in a thin, luminous atmosphere.', size: '12,742 km' },
  { title: 'The Solar System', description: 'A blazing, procedural Sun anchors the eight-planet system.', size: '287 billion km' },
  { title: 'Milky Way Galaxy', description: 'A barred spiral of stars, dust lanes, and a radiant galactic core.', size: '100,000 light years' },
  { title: 'Observable Universe', description: 'A living map of galaxies spread across the cosmic web.', size: '93 billion light years' },
]

export function CosmicScaleSimulator() {
  const mountRef = useRef<HTMLDivElement>(null)
  const [step, setStep] = useState(0)
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
    camera.position.set(0, 1.5, 13)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); renderer.outputColorSpace = THREE.SRGBColorSpace
    mount.appendChild(renderer.domElement)
    const root = new THREE.Group(); scene.add(root)
    scene.add(new THREE.AmbientLight(0x334466, 1.5))
    const sun = new THREE.Mesh(new THREE.SphereGeometry(2.35, 48, 48), new THREE.MeshBasicMaterial({ color: 0xff8a18 }))
    const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(2.8, 32, 32), new THREE.MeshBasicMaterial({ color: 0xff5b16, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false }))
    root.add(sun, sunGlow)
    const halo = new THREE.Mesh(new THREE.SphereGeometry(3.15, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffcc55, transparent: true, opacity: .07, blending: THREE.AdditiveBlending, depthWrite: false })); root.add(halo)
    const count = 1800; const positions = new Float32Array(count * 3); const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) { const a = Math.random() * Math.PI * 2; const r = 3 + Math.random() * 3.8; positions[i*3]=Math.cos(a)*r; positions[i*3+1]=(Math.random()-.5)*.9; positions[i*3+2]=Math.sin(a)*r; colors[i*3]=1; colors[i*3+1]=.25 + Math.random()*.55; colors[i*3+2]=.02 }
    const flare = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ size: .045, vertexColors: true, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); flare.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3)); flare.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors,3)); root.add(flare)
    const stars = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0x9edcff, size: .04, transparent: true, opacity: .7 })); const starPos = new Float32Array(900); for (let i=0;i<300;i++){starPos[i*3]=(Math.random()-.5)*35;starPos[i*3+1]=(Math.random()-.5)*22;starPos[i*3+2]=-Math.random()*18}; stars.geometry.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3)); scene.add(stars)
    let frame=0; let last=0; const resize=()=>{const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}; const animate=(time:number)=>{const dt=Math.min((time-last)/1000,.05);last=time;sun.rotation.y+=dt*.08;flare.rotation.y-=dt*.12;flare.rotation.z+=dt*.04;halo.scale.setScalar(1+Math.sin(time*.002)*.025);renderer.render(scene,camera);frame=requestAnimationFrame(animate)}; resize(); window.addEventListener('resize',resize); frame=requestAnimationFrame(animate); return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);renderer.dispose();mount.removeChild(renderer.domElement)}
  }, [])
  return <section className="mx-auto w-full max-w-5xl space-y-5 font-mono" aria-labelledby="cosmic-scale-title"><header className="text-center"><h2 id="cosmic-scale-title" className="text-2xl font-black uppercase text-white sm:text-4xl">Cosmic Scale Simulator</h2><p className="mt-2 text-xs text-slate-400">A performant dimensional journey from Earth to the observable universe.</p></header><div className="overflow-hidden rounded-2xl border border-cyan-400/30 bg-[#020205] shadow-[0_0_45px_rgba(0,242,254,.12)]"><div ref={mountRef} className="h-[340px] w-full touch-none sm:h-[500px]" aria-label="Interactive cosmic scale visualization" /><nav className="flex justify-center gap-2 border-t border-white/10 p-3" aria-label="Cosmic scale levels">{steps.map((item,index)=><button key={item.title} type="button" aria-label={`Show ${item.title}`} aria-current={step===index?'step':undefined} onClick={()=>setStep(index)} className={`h-3 rounded-full transition-all ${step===index?'w-9 bg-cyan-300 shadow-[0_0_12px_#00f2fe]':'w-3 bg-white/25 hover:bg-white/60'}`} />)}</nav></div><div className="rounded-2xl border border-cyan-400/20 bg-slate-950/80 p-5 text-center"><h3 className="text-xl font-bold text-white">{steps[step].title}</h3><p className="mx-auto mt-2 max-w-2xl font-sans text-sm leading-relaxed text-slate-300">{steps[step].description}</p><span className="mt-3 inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs text-cyan-200">Scale: {steps[step].size}</span><div className="mt-4 flex justify-center gap-3"><button type="button" disabled={step===0} onClick={()=>setStep(value=>value-1)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-200 disabled:opacity-40">Zoom In</button><button type="button" disabled={step===steps.length-1} onClick={()=>setStep(value=>value+1)} className="rounded-xl bg-cyan-300 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">Zoom Out</button></div></div></section>
}

export default CosmicScaleSimulator
