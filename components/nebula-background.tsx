'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const vertexShader = `attribute float size; attribute float phase; varying float vPhase; void main(){ vPhase=phase; vec4 mvPosition=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*(260.0/-mvPosition.z); gl_Position=projectionMatrix*mvPosition; }`
const fragmentShader = `uniform float time; uniform vec2 pointer; varying float vPhase; float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);} float fbm(vec2 p){float v=0.0,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p*=2.0;a*=.5;}return v;} void main(){vec2 uv=gl_PointCoord-.5;float d=length(uv);if(d>.5)discard;float glow=smoothstep(.5,0.0,d);float n=fbm(gl_FragCoord.xy*.008+time*.012);vec3 c=mix(vec3(.02,.01,.1),vec3(0.,.95,1.),n);c=mix(c,vec3(.5,0.,1.),smoothstep(.42,.8,n));gl_FragColor=vec4(c,glow*.75);}`

export function NebulaBackground() {
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(55, 1, .1, 100)
    camera.position.z = 12
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); renderer.setClearColor(0x05021a, 0)
    mount.appendChild(renderer.domElement)
    const mobile = window.matchMedia('(max-width: 767px)').matches
    const count = mobile ? 5200 : 11000
    const positions = new Float32Array(count * 3), sizes = new Float32Array(count), phases = new Float32Array(count)
    for (let i=0;i<count;i++){const r=Math.pow(Math.random(),.55)*18;const a=Math.random()*Math.PI*2;positions[i*3]=Math.cos(a)*r;positions[i*3+1]=(Math.random()-.5)*10;positions[i*3+2]=(Math.random()-.5)*12;sizes[i]=Math.random()*2.2+.4;phases[i]=Math.random()*Math.PI*2}
    const geometry=new THREE.BufferGeometry(); geometry.setAttribute('position',new THREE.BufferAttribute(positions,3)); geometry.setAttribute('size',new THREE.BufferAttribute(sizes,1)); geometry.setAttribute('phase',new THREE.BufferAttribute(phases,1))
    const material=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:{value:0},pointer:{value:new THREE.Vector2()}},vertexShader,fragmentShader})
    const field=new THREE.Points(geometry,material); scene.add(field)
    let width=0,height=0,frame=0,px=0,py=0
    const resize=()=>{width=mount.clientWidth||window.innerWidth;height=mount.clientHeight||window.innerHeight;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false)}
    const move=(e:PointerEvent)=>{px=e.clientX/window.innerWidth-.5;py=e.clientY/window.innerHeight-.5}
    const animate=(t:number)=>{material.uniforms.time.value=t*.001;material.uniforms.pointer.value.set(px,py);field.rotation.y=t*.000012;field.rotation.x=py*.025;field.position.x += (px*.22-field.position.x)*.01;field.position.y += (-py*.16-field.position.y)*.01;renderer.render(scene,camera);frame=requestAnimationFrame(animate)}
    resize(); window.addEventListener('resize',resize,{passive:true}); window.addEventListener('pointermove',move,{passive:true}); frame=requestAnimationFrame(animate)
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',move);geometry.dispose();material.dispose();renderer.dispose();mount.removeChild(renderer.domElement)}
  },[])
  return <div ref={mountRef} aria-hidden="true" className="nebula-background" />
}
 
