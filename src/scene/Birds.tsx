import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { QUALITY } from './quality'

type Mode = 'fly' | 'approach' | 'perch' | 'takeoff'

type BirdData = {
  radius: number
  speed: number
  height: number
  phase: number
  wing: number
  perch: THREE.Vector3
  perchYaw: number
  mode: Mode
  modeT: number
  perchFor: number
  flyFor: number
  from: THREE.Vector3
  to: THREE.Vector3
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

/** Keep birds in the yard — never toward / through the window into the room. */
const MAX_Z = 0.85

/**
 * Birds circle and perch on the tree / treehouse only (outside).
 */
export function Birds() {
  const group = useRef<THREE.Group>(null)
  const count = QUALITY.treeDetail === 'high' ? 5 : 3

  const perches = useMemo(
    () => [
      // treehouse rail / lower branches only — no interior sill
      new THREE.Vector3(-0.45, 2.15, 0.55),
      new THREE.Vector3(0.25, 2.05, 0.45),
      new THREE.Vector3(-0.7, 2.35, 0.35),
      new THREE.Vector3(0.55, 2.45, 0.25),
      new THREE.Vector3(-0.15, 2.55, 0.15),
    ],
    [],
  )

  const birds = useRef<BirdData[]>(
    Array.from({ length: count }, (_, i) => {
      const perch = perches[i % perches.length].clone()
      return {
        radius: 0.85 + (i % 3) * 0.35,
        speed: 0.32 + (i % 4) * 0.11,
        height: 2.2 + (i % 3) * 0.35,
        phase: i * 1.55,
        wing: 2.4 + i * 0.35,
        perch,
        perchYaw: Math.PI * 0.75,
        mode: (i % 3 === 0 ? 'perch' : 'fly') as Mode,
        modeT: i * 0.8,
        perchFor: 3.5 + (i % 3) * 1.4,
        flyFor: 5 + (i % 4) * 1.8,
        from: new THREE.Vector3(),
        to: perch.clone(),
      }
    }),
  )

  const mats = useMemo(
    () => ({
      body: new THREE.MeshLambertMaterial({ color: '#1a1a1e' }),
      bodyWarm: new THREE.MeshLambertMaterial({ color: '#2a2218' }),
      wing: new THREE.MeshLambertMaterial({ color: '#2a2a30' }),
      beak: new THREE.MeshLambertMaterial({ color: '#c47828' }),
    }),
    [],
  )

  const wingRefs = useRef<(THREE.Mesh | null)[]>([])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const tmpOrbit = useMemo(() => new THREE.Vector3(), [])

  const clampOutside = (pos: THREE.Vector3) => {
    pos.z = Math.min(pos.z, MAX_Z)
  }

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    if (!group.current) return

    group.current.children.forEach((child, i) => {
      const b = birds.current[i]
      if (!b || child.type !== 'Group') return

      b.modeT += delta

      // Orbit stays in the yard (negative-ish z toward sky, never past MAX_Z)
      const orbitX = Math.cos(t * b.speed + b.phase) * b.radius
      const orbitY = b.height + Math.sin(t * 2.2 + b.phase) * 0.12
      const orbitZ = -0.15 + Math.sin(t * b.speed + b.phase) * b.radius * 0.35
      const orbitPos = tmp.set(orbitX, orbitY, Math.min(orbitZ, MAX_Z))

      if (b.mode === 'fly') {
        child.position.copy(orbitPos)
        clampOutside(child.position)
        child.rotation.y = -(t * b.speed + b.phase) + Math.PI / 2
        const wing = wingRefs.current[i]
        if (wing) wing.rotation.z = Math.sin(t * b.wing + b.phase) * 0.6

        if (b.modeT > b.flyFor) {
          const occupied = birds.current.some(
            (o, j) =>
              j !== i &&
              (o.mode === 'perch' || o.mode === 'approach') &&
              o.perch.distanceToSquared(b.perch) < 0.04,
          )
          if (!occupied) {
            b.mode = 'approach'
            b.modeT = 0
            b.from.copy(child.position)
            b.to.copy(b.perch)
          } else {
            b.modeT = b.flyFor * 0.5
          }
        }
      } else if (b.mode === 'approach') {
        const dur = 1.6
        const u = easeInOut(Math.min(1, b.modeT / dur))
        child.position.lerpVectors(b.from, b.to, u)
        child.position.y += Math.sin(u * Math.PI) * 0.25
        clampOutside(child.position)
        child.lookAt(b.to.x, b.to.y, b.to.z)
        const wing = wingRefs.current[i]
        if (wing) wing.rotation.z = Math.sin(t * (b.wing * 1.4) + b.phase) * 0.75
        if (u >= 1) {
          b.mode = 'perch'
          b.modeT = 0
          child.position.copy(b.perch)
          child.rotation.set(0, b.perchYaw, 0)
        }
      } else if (b.mode === 'perch') {
        child.position.copy(b.perch)
        child.rotation.set(0, b.perchYaw + Math.sin(t * 0.7 + b.phase) * 0.08, 0)
        const wing = wingRefs.current[i]
        if (wing) wing.rotation.z = THREE.MathUtils.damp(wing.rotation.z, 0.05, 6, delta)
        if (Math.sin(t * 3 + b.phase) > 0.97) {
          child.position.y = b.perch.y + 0.02
        }
        if (b.modeT > b.perchFor) {
          b.mode = 'takeoff'
          b.modeT = 0
          b.from.copy(b.perch)
        }
      } else if (b.mode === 'takeoff') {
        const dur = 1.2
        const u = easeInOut(Math.min(1, b.modeT / dur))
        tmpOrbit.set(
          Math.cos(t * b.speed + b.phase) * b.radius,
          b.height,
          Math.min(-0.15 + Math.sin(t * b.speed + b.phase) * b.radius * 0.35, MAX_Z),
        )
        child.position.lerpVectors(b.from, tmpOrbit, u)
        child.position.y += Math.sin(u * Math.PI) * 0.35
        clampOutside(child.position)
        const wing = wingRefs.current[i]
        if (wing) wing.rotation.z = Math.sin(t * b.wing * 1.6) * 0.85
        if (u >= 1) {
          b.mode = 'fly'
          b.modeT = 0
          b.perch.copy(perches[(i + Math.floor(t) + 1) % perches.length])
          b.perchFor = 3 + Math.random() * 4
          b.flyFor = 4 + Math.random() * 5
        }
      }
    })
  })

  return (
    <group ref={group} position={[0.35, 0, 0.45]}>
      {birds.current.map((_, i) => (
        <group key={i}>
          <mesh material={i % 2 === 0 ? mats.body : mats.bodyWarm} scale={[1, 0.55, 0.38]}>
            <sphereGeometry args={[0.055, 6, 5]} />
          </mesh>
          <mesh material={mats.beak} position={[0.065, 0, 0]} rotation={[0, 0, -0.25]}>
            <coneGeometry args={[0.012, 0.035, 4]} />
          </mesh>
          <mesh
            ref={(el) => {
              wingRefs.current[i] = el
            }}
            material={mats.wing}
            position={[0, 0.01, 0]}
          >
            <boxGeometry args={[0.13, 0.01, 0.045]} />
          </mesh>
          <mesh material={mats.wing} position={[-0.05, 0.01, 0]} rotation={[0, 0, 0.4]}>
            <boxGeometry args={[0.05, 0.008, 0.03]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
