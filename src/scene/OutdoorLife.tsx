import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { QUALITY } from './quality'
import type { TimeOfDay } from '../experience/usePlayerMachine'

/** Falling leaves drifting past the window. */
function FallingLeaves({ count = QUALITY.treeDetail === 'high' ? 18 : 10 }: { count?: number }) {
  const group = useRef<THREE.Group>(null)
  const data = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        x: -2.5 + Math.random() * 5,
        y: 2 + Math.random() * 3.5,
        z: -0.5 + Math.random() * 2,
        spin: 0.6 + Math.random() * 1.4,
        drift: 0.15 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
        size: 0.04 + Math.random() * 0.05,
      })),
    [count],
  )

  const mat = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: '#c45a28',
        side: THREE.DoubleSide,
      }),
    [],
  )
  const mat2 = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: '#d4a030',
        side: THREE.DoubleSide,
      }),
    [],
  )

  useFrame((_, delta) => {
    if (!group.current) return
    group.current.children.forEach((child, i) => {
      const d = data[i]
      if (!d) return
      child.position.y -= d.drift * delta
      child.position.x += Math.sin(child.position.y * 2 + d.phase) * delta * 0.2
      child.rotation.x += d.spin * delta
      child.rotation.z += d.spin * 0.6 * delta
      if (child.position.y < -0.2) {
        child.position.y = 4.5 + Math.random()
        child.position.x = -2.5 + Math.random() * 5
      }
    })
  })

  return (
    <group ref={group}>
      {data.map((d, i) => (
        <mesh
          key={i}
          position={[d.x, d.y, d.z]}
          material={i % 2 === 0 ? mat : mat2}
          rotation={[Math.random(), Math.random(), Math.random()]}
        >
          <planeGeometry args={[d.size, d.size * 1.3]} />
        </mesh>
      ))}
    </group>
  )
}

/** Soft butterflies looping near flowers / sill. */
function Butterflies({ count = QUALITY.treeDetail === 'high' ? 4 : 2 }: { count?: number }) {
  const group = useRef<THREE.Group>(null)
  const wingL = useRef<(THREE.Mesh | null)[]>([])
  const wingR = useRef<(THREE.Mesh | null)[]>([])
  const data = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        cx: -0.8 + i * 0.55,
        cy: 1.4 + (i % 2) * 0.35,
        cz: 1.6 + (i % 3) * 0.2,
        r: 0.25 + (i % 3) * 0.1,
        speed: 0.7 + i * 0.15,
        phase: i * 2.1,
      })),
    [count],
  )

  const body = useMemo(() => new THREE.MeshLambertMaterial({ color: '#2a2a20' }), [])
  const wing = useMemo(
    () =>
      new THREE.MeshLambertMaterial({
        color: '#e8a030',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      }),
    [],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (!group.current) return
    group.current.children.forEach((child, i) => {
      const d = data[i]
      if (!d) return
      const a = t * d.speed + d.phase
      child.position.set(
        d.cx + Math.cos(a) * d.r,
        d.cy + Math.sin(a * 2.2) * 0.12,
        d.cz + Math.sin(a) * d.r * 0.5,
      )
      child.rotation.y = -a + Math.PI / 2
      const flap = Math.sin(t * 14 + d.phase) * 0.7
      const l = wingL.current[i]
      const r = wingR.current[i]
      if (l) l.rotation.y = flap
      if (r) r.rotation.y = -flap
    })
  })

  return (
    <group ref={group}>
      {data.map((_, i) => (
        <group key={i} scale={0.7}>
          <mesh material={body}>
            <sphereGeometry args={[0.012, 5, 4]} />
          </mesh>
          <mesh
            ref={(el) => {
              wingL.current[i] = el
            }}
            material={wing}
            position={[0.02, 0, 0]}
          >
            <planeGeometry args={[0.05, 0.035]} />
          </mesh>
          <mesh
            ref={(el) => {
              wingR.current[i] = el
            }}
            material={wing}
            position={[-0.02, 0, 0]}
          >
            <planeGeometry args={[0.05, 0.035]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** Garden shrubs + fence posts under the tree. */
function YardDressing({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const bush = useMemo(() => new THREE.MeshLambertMaterial({ color: '#2d5a24' }), [])
  const bushDark = useMemo(() => new THREE.MeshLambertMaterial({ color: '#1e4018' }), [])
  const wood = useMemo(() => new THREE.MeshLambertMaterial({ color: '#6a4a28' }), [])
  const flower = useMemo(() => new THREE.MeshLambertMaterial({ color: '#e07090' }), [])
  const night = timeOfDay === 'night'

  return (
    <group>
      {/* bushes */}
      {[
        [-2.4, 0.35, 0.4],
        [1.8, 0.3, 0.9],
        [-2.6, 0.4, -0.2],
        [2.2, 0.35, 0.2],
      ].map((p, i) => (
        <mesh
          key={i}
          material={i % 2 === 0 ? bush : bushDark}
          position={p as [number, number, number]}
          scale={[1, 0.75, 1]}
        >
          <icosahedronGeometry args={[0.45 + (i % 3) * 0.08, 0]} />
        </mesh>
      ))}

      {/* fence line */}
      {[-1.5, -0.75, 0, 0.75, 1.5].map((x, i) => (
        <group key={i} position={[x, 0, 1.35]}>
          <mesh material={wood} position={[0, 0.35, 0]}>
            <boxGeometry args={[0.06, 0.7, 0.06]} />
          </mesh>
          {i < 4 && (
            <mesh material={wood} position={[0.375, 0.5, 0]}>
              <boxGeometry args={[0.75, 0.04, 0.04]} />
            </mesh>
          )}
        </group>
      ))}

      {/* little flowers near sill line */}
      {[-0.6, -0.2, 0.25, 0.7].map((x, i) => (
        <mesh key={i} material={flower} position={[x, 0.12, 1.55]}>
          <sphereGeometry args={[0.035, 6, 5]} />
        </mesh>
      ))}

      {/* firefly dots at night */}
      {night &&
        Array.from({ length: 8 }, (_, i) => (
          <Firefly key={i} seed={i} />
        ))}
    </group>
  )
}

function Firefly({ seed }: { seed: number }) {
  const ref = useRef<THREE.Mesh>(null)
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#d4ff80',
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
      }),
    [],
  )
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime
    ref.current.position.set(
      Math.sin(t * 0.4 + seed) * 1.8,
      1.2 + Math.sin(t * 0.7 + seed * 1.3) * 0.8,
      0.5 + Math.cos(t * 0.35 + seed) * 1.2,
    )
    mat.opacity = 0.25 + Math.abs(Math.sin(t * 3 + seed)) * 0.65
  })
  return (
    <mesh ref={ref} material={mat}>
      <sphereGeometry args={[0.025, 6, 6]} />
    </mesh>
  )
}

/** Distant rolling hills for depth beyond the yard. */
function DistantHills({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const night = timeOfDay === 'night'
  return (
    <group position={[0, 0.2, -2.2]}>
      <mesh position={[-3.5, 0.6, 0]} scale={[2.2, 1.4, 1]}>
        <icosahedronGeometry args={[1.2, 0]} />
        <meshLambertMaterial color={night ? '#1a2418' : '#3a5a30'} />
      </mesh>
      <mesh position={[3.2, 0.5, -0.4]} scale={[2.5, 1.2, 1]}>
        <icosahedronGeometry args={[1.1, 0]} />
        <meshLambertMaterial color={night ? '#152018' : '#2f4a28'} />
      </mesh>
      <mesh position={[0.5, 0.35, -0.8]} scale={[3.2, 0.9, 1]}>
        <icosahedronGeometry args={[1.3, 0]} />
        <meshLambertMaterial color={night ? '#121a12' : '#355028'} />
      </mesh>
    </group>
  )
}

/** Soft rain streaks outside the window — denser in afternoon/night. */
function Rain({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const group = useRef<THREE.Group>(null)
  const count = timeOfDay === 'night' ? 70 : timeOfDay === 'afternoon' ? 36 : 8
  const data = useMemo(
    () =>
      Array.from({ length: 70 }, () => ({
        x: -3 + Math.random() * 6,
        y: Math.random() * 5,
        z: -0.2 + Math.random() * 2.4,
        speed: 2.8 + Math.random() * 2.2,
        len: 0.08 + Math.random() * 0.12,
      })),
    [],
  )
  const mat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#c8d8e8',
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
      }),
    [],
  )

  useFrame((_, delta) => {
    if (!group.current) return
    const active = timeOfDay === 'day' ? 8 : timeOfDay === 'afternoon' ? 36 : 70
    mat.opacity = timeOfDay === 'night' ? 0.4 : timeOfDay === 'afternoon' ? 0.28 : 0.12
    group.current.children.forEach((child, i) => {
      const d = data[i]
      if (!d) return
      child.visible = i < active
      if (!child.visible) return
      child.position.y -= d.speed * delta
      if (child.position.y < -0.2) {
        child.position.y = 4.5 + Math.random()
        child.position.x = -3 + Math.random() * 6
      }
    })
  })

  return (
    <group ref={group}>
      {data.map((d, i) => (
        <mesh
          key={i}
          position={[d.x, d.y, d.z]}
          material={mat}
          visible={i < count}
        >
          <boxGeometry args={[0.008, d.len, 0.008]} />
        </mesh>
      ))}
    </group>
  )
}

export function OutdoorLife({ timeOfDay = 'afternoon' }: { timeOfDay?: TimeOfDay }) {
  return (
    <group>
      <DistantHills timeOfDay={timeOfDay} />
      <YardDressing timeOfDay={timeOfDay} />
      <FallingLeaves />
      {timeOfDay === 'day' && <Butterflies />}
      <Rain timeOfDay={timeOfDay} />
    </group>
  )
}
