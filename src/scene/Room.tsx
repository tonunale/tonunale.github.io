import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Tree } from './Tree'
import { Birds } from './Birds'
import { SkyBodies } from './SkyBodies'
import { WindowCelestials } from './WindowCelestials'
import { OutdoorLife } from './OutdoorLife'
import { QUALITY } from './quality'
import { leafFlicker } from './Atmosphere'
import type { TimeOfDay } from '../experience/usePlayerMachine'

function paintSky(ctx: CanvasRenderingContext2D, timeOfDay: TimeOfDay, drift: number) {
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  if (timeOfDay === 'night') {
    g.addColorStop(0, '#080818')
    g.addColorStop(0.35, '#14143a')
    g.addColorStop(0.7, '#2a2048')
    g.addColorStop(1, '#1a1830')
  } else if (timeOfDay === 'afternoon') {
    g.addColorStop(0, '#3a6a9a')
    g.addColorStop(0.3, '#6a2858')
    g.addColorStop(0.55, '#c45a40')
    g.addColorStop(0.8, '#e89060')
    g.addColorStop(1, '#8a6048')
  } else {
    g.addColorStop(0, '#4a90c8')
    g.addColorStop(0.35, '#8ec4e8')
    g.addColorStop(0.65, '#d4e8c8')
    g.addColorStop(1, '#b8c890')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)

  const ox = drift * 36
  const clouds = [
    [40, 55, 70, 22],
    [100, 48, 55, 18],
    [170, 70, 65, 20],
    [210, 40, 45, 14],
    [60, 95, 50, 16],
  ]
  for (const [x, y, rx, ry] of clouds) {
    ctx.fillStyle =
      timeOfDay === 'night'
        ? 'rgba(180,190,220,0.12)'
        : timeOfDay === 'afternoon'
          ? 'rgba(255,200,180,0.28)'
          : 'rgba(255,255,255,0.5)'
    ctx.beginPath()
    ctx.ellipse(x + ox, y, rx, ry, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(x + ox + rx * 0.45, y + 4, rx * 0.7, ry * 0.85, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // Stars only — sun/moon come from WindowCelestials (no duplicates)
  if (timeOfDay === 'night') {
    for (let i = 0; i < 55; i++) {
      const sx = (i * 47) % 256
      const sy = (i * 91) % 110
      ctx.fillStyle = `rgba(255,255,255,${0.3 + (i % 5) * 0.12})`
      ctx.fillRect(sx, sy, 1.5, 1.5)
    }
  }
}

function makeSkyTexture(timeOfDay: TimeOfDay) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  paintSky(ctx, timeOfDay, 0)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return { tex, canvas: c, ctx }
}

function makeWallTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 128
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#2a241c'
  ctx.fillRect(0, 0, 128, 128)
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = `rgba(0,0,0,${0.02 + Math.random() * 0.03})`
    ctx.fillRect(Math.random() * 128, Math.random() * 128, 2, 2)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 3)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeFloorTexture() {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#1c1610'
  ctx.fillRect(0, 0, 256, 256)
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = x % 64 === 0 ? '#221a12' : '#1a1410'
    ctx.fillRect(x, 0, 30, 256)
    for (let y = 0; y < 256; y += 8) {
      ctx.fillStyle = `rgba(255,200,120,${0.01 + Math.random() * 0.02})`
      ctx.fillRect(x + 2, y, 26, 3)
    }
  }
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(6, 6)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

function makeRayTexture() {
  const c = document.createElement('canvas')
  c.width = 64
  c.height = 256
  const ctx = c.getContext('2d')!
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, 'rgba(255,236,180,0.55)')
  g.addColorStop(0.35, 'rgba(255,220,150,0.22)')
  g.addColorStop(1, 'rgba(255,200,120,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 256)
  const side = ctx.createLinearGradient(0, 0, 64, 0)
  side.addColorStop(0, 'rgba(0,0,0,0.85)')
  side.addColorStop(0.5, 'rgba(0,0,0,0)')
  side.addColorStop(1, 'rgba(0,0,0,0.85)')
  ctx.globalCompositeOperation = 'destination-out'
  ctx.fillStyle = side
  ctx.fillRect(0, 0, 64, 256)
  return new THREE.CanvasTexture(c)
}

/** Soft god-ray shafts — opacity synced to canopy leaf flicker. */
function SunRays({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const group = useRef<THREE.Group>(null)
  const mats = useRef<THREE.MeshBasicMaterial[]>([])
  const tex = useMemo(() => makeRayTexture(), [])

  const rays: { x: number; rotY: number; rotX: number; w: number; len: number }[] = [
    { x: -0.35, rotY: 0.08, rotX: 0.55, w: 0.3, len: 2.7 },
    { x: 0, rotY: -0.02, rotX: 0.5, w: 0.4, len: 3.0 },
    { x: 0.32, rotY: -0.1, rotX: 0.52, w: 0.28, len: 2.6 },
    { x: -0.55, rotY: 0.18, rotX: 0.58, w: 0.22, len: 2.3 },
    { x: 0.5, rotY: -0.16, rotX: 0.56, w: 0.2, len: 2.4 },
  ]

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const night = timeOfDay === 'night'
    const afternoon = timeOfDay === 'afternoon'
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.15) * 0.025
      group.current.position.x = Math.sin(t * 0.12) * 0.04
    }
    mats.current.forEach((m, i) => {
      if (!m) return
      const base = night ? 0.08 : afternoon ? 0.35 : 0.55
      m.opacity = base * leafFlicker.value + Math.sin(t * 0.4 + i * 0.9) * 0.08
      m.color.set(night ? '#8899cc' : afternoon ? '#ff9060' : '#ffffff')
    })
  })

  return (
    <group ref={group} position={[0, 1.85, -1.35]}>
      {rays.map((r, i) => (
        <mesh
          key={i}
          position={[r.x, -0.15, r.len * 0.35]}
          rotation={[r.rotX, r.rotY, 0]}
          renderOrder={2}
        >
          <planeGeometry args={[r.w, r.len]} />
          <meshBasicMaterial
            ref={(m) => {
              if (m) mats.current[i] = m
            }}
            map={tex}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
            opacity={0.7}
          />
        </mesh>
      ))}
    </group>
  )
}

function DriftingSky({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const mesh = useRef<THREE.Mesh>(null)
  const sky = useMemo(() => makeSkyTexture(timeOfDay), [timeOfDay])
  const lastPaint = useRef(0)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (t - lastPaint.current < 0.25) return
    lastPaint.current = t
    paintSky(
      sky.ctx,
      timeOfDay,
      Math.sin(t * 0.08) * 0.5 + Math.sin(t * 0.03) * 0.3,
    )
    sky.tex.needsUpdate = true
  })

  return (
    <mesh ref={mesh} position={[0, 2.4, 0]}>
      <planeGeometry args={[14, 7]} />
      <meshBasicMaterial map={sky.tex} />
    </mesh>
  )
}

/**
 * Interior room with a back-wall window behind the monitor,
 * large tree outside, and cheap additive sun rays.
 */
export function Room({ timeOfDay = 'afternoon' }: { timeOfDay?: TimeOfDay }) {
  const wall = useMemo(() => makeWallTexture(), [])
  const floor = useMemo(() => makeFloorTexture(), [])
  const cast = QUALITY.shadows

  const winW = 1.7
  const winH = 1.15
  const winY = 1.7
  const wallZ = -1.45

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow={cast} position={[0, 0, 0.4]}>
        <planeGeometry args={[10, 10]} />
        <meshStandardMaterial map={floor} roughness={0.92} metalness={0} />
      </mesh>

      <mesh position={[0, winY + winH / 2 + 0.55, wallZ]} receiveShadow={cast}>
        <planeGeometry args={[8, 1.1]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <mesh position={[0, (winY - winH / 2) / 2, wallZ]} receiveShadow={cast}>
        <planeGeometry args={[8, winY - winH / 2]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <mesh position={[-(winW / 2 + 1.55), winY, wallZ]} receiveShadow={cast}>
        <planeGeometry args={[3.1, winH]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <mesh position={[winW / 2 + 1.55, winY, wallZ]} receiveShadow={cast}>
        <planeGeometry args={[3.1, winH]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>

      <mesh position={[-2.4, 1.55, 0.2]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[5.5, 3.2]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>
      <mesh position={[2.6, 1.55, 0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[5.5, 3.2]} />
        <meshStandardMaterial map={wall} roughness={0.95} />
      </mesh>

      {/* Sun/moon live in the window opening itself (behind glass, left side) */}
      <WindowCelestials
        timeOfDay={timeOfDay}
        position={[0, winY, wallZ - 0.04]}
        width={winW}
        height={winH}
      />

      <group position={[0, winY, wallZ + 0.02]}>
        <mesh position={[0, winH / 2, 0]}>
          <boxGeometry args={[winW + 0.1, 0.06, 0.06]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.55} />
        </mesh>
        <mesh position={[0, -winH / 2, 0]}>
          <boxGeometry args={[winW + 0.1, 0.06, 0.06]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.55} />
        </mesh>
        <mesh position={[-winW / 2, 0, 0]}>
          <boxGeometry args={[0.06, winH, 0.06]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.55} />
        </mesh>
        <mesh position={[winW / 2, 0, 0]}>
          <boxGeometry args={[0.06, winH, 0.06]} />
          <meshStandardMaterial color="#d8cfc0" roughness={0.55} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.04, winH - 0.04, 0.04]} />
          <meshStandardMaterial color="#cfc6b4" roughness={0.55} />
        </mesh>
        <mesh>
          <boxGeometry args={[winW - 0.04, 0.04, 0.04]} />
          <meshStandardMaterial color="#cfc6b4" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <planeGeometry args={[winW - 0.08, winH - 0.08]} />
          <meshStandardMaterial
            color="#c8d8e8"
            transparent
            opacity={0.05}
            roughness={0.05}
            metalness={0.05}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0, -winH / 2 - 0.04, 0.08]}>
          <boxGeometry args={[winW + 0.16, 0.04, 0.16]} />
          <meshStandardMaterial color="#e8e0d0" roughness={0.65} />
        </mesh>
      </group>

      <group position={[0, 0, -3.8]}>
        <DriftingSky timeOfDay={timeOfDay} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 1]}>
          <planeGeometry args={[16, 10]} />
          <meshLambertMaterial color="#3a5a28" />
        </mesh>
        <SkyBodies timeOfDay={timeOfDay} />
        {/* Centered in the outdoor view so the treehouse reads through the window */}
        <Tree position={[0.35, 0, 0.45]} />
        <OutdoorLife timeOfDay={timeOfDay} />
        <mesh position={[-2.8, 2.0, -1.2]} scale={[1.3, 1.5, 1.3]}>
          <icosahedronGeometry args={[1.1, 0]} />
          <meshLambertMaterial color="#1a3a18" />
        </mesh>
        <mesh position={[2.6, 1.7, -0.8]} scale={[1.0, 1.2, 1.0]}>
          <icosahedronGeometry args={[1.0, 0]} />
          <meshLambertMaterial color="#243f1c" />
        </mesh>
        <Birds />
      </group>

      <SunRays timeOfDay={timeOfDay} />
      <SunPatch timeOfDay={timeOfDay} />
    </group>
  )
}

function SunPatch({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  useFrame((state) => {
    if (!mat.current) return
    const night = timeOfDay === 'night'
    const afternoon = timeOfDay === 'afternoon'
    mat.current.opacity =
      (night ? 0.015 : afternoon ? 0.05 : 0.08) +
      Math.sin(state.clock.elapsedTime * 0.35) * 0.02 * leafFlicker.value
    mat.current.color.set(night ? '#a0b0e0' : afternoon ? '#ffb080' : '#ffe8c0')
  })
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.1, 0.015, 0.15]} renderOrder={1}>
      <planeGeometry args={[1.9, 2.3]} />
      <meshBasicMaterial
        ref={mat}
        color="#ffe8c0"
        transparent
        opacity={0.08}
        depthWrite={false}
      />
    </mesh>
  )
}
