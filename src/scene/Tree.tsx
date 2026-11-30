import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { QUALITY } from './quality'
import { leafFlicker } from './Atmosphere'

/** Large tree with wind sway + a small treehouse in the canopy. */
export function Tree({ position }: { position: [number, number, number] }) {
  const canopy = useRef<THREE.Group>(null)
  const house = useRef<THREE.Group>(null)
  const high = QUALITY.treeDetail === 'high'

  const bark = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#5a3a22' }),
    [],
  )
  const barkDark = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#3d2616' }),
    [],
  )
  const leaf = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#3d8a35' }),
    [],
  )
  const leafMid = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#2f6f2a' }),
    [],
  )
  const leafDark = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#1e4f1c' }),
    [],
  )
  const wood = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#8a6238' }),
    [],
  )
  const woodDark = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#6a4a28' }),
    [],
  )

  const clusters = useMemo(() => {
    // Canopy sits mostly above the low treehouse so the house stays visible
    const pts: { p: [number, number, number]; r: number; mat: number; phase: number }[] = [
      { p: [0.15, 3.55, -0.15], r: 1.45, mat: 0, phase: 0.1 },
      { p: [-1.15, 3.2, 0.15], r: 1.1, mat: 2, phase: 0.7 },
      { p: [1.2, 3.25, -0.35], r: 1.15, mat: 0, phase: 1.3 },
      { p: [0.2, 4.25, 0.35], r: 1.05, mat: 1, phase: 2.0 },
      { p: [-0.65, 4.0, -0.7], r: 0.95, mat: 0, phase: 2.6 },
      { p: [0.95, 3.85, 0.55], r: 0.85, mat: 2, phase: 3.1 },
      { p: [-0.35, 2.95, -0.85], r: 0.9, mat: 1, phase: 3.5 },
    ]
    if (high) {
      pts.push(
        { p: [-1.35, 3.65, -0.35], r: 0.8, mat: 1, phase: 3.8 },
        { p: [1.45, 3.55, 0.2], r: 0.75, mat: 2, phase: 4.4 },
        { p: [0.1, 4.7, -0.1], r: 0.7, mat: 0, phase: 5.0 },
        { p: [0.7, 3.35, 0.9], r: 0.65, mat: 1, phase: 5.5 },
      )
    }
    return pts
  }, [high])

  const mats = [leaf, leafMid, leafDark]
  const segs = high ? 8 : 6
  const clusterRefs = useRef<(THREE.Mesh | null)[]>([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    if (canopy.current) {
      canopy.current.rotation.z = Math.sin(t * 0.4) * 0.04
      canopy.current.rotation.x = Math.sin(t * 0.25 + 1.2) * 0.025
    }
    if (house.current) {
      house.current.rotation.z = Math.sin(t * 0.4) * 0.015
    }
    let flickerSum = 0
    clusterRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const phase = clusters[i]?.phase ?? i
      const wave = Math.sin(t * 0.85 + phase)
      const s = 1 + wave * 0.03
      mesh.scale.set(s, s * 0.82, s)
      flickerSum += 0.5 + wave * 0.5
    })
    const n = Math.max(1, clusterRefs.current.filter(Boolean).length)
    leafFlicker.value = 0.45 + (flickerSum / n) * 0.35
  })

  return (
    <group position={position}>
      {/* trunk with slight lean */}
      <mesh material={bark} position={[0, 1.5, 0]}>
        <cylinderGeometry args={[0.26, 0.42, 3.0, segs]} />
      </mesh>
      <mesh material={barkDark} position={[-0.4, 2.9, 0.15]} rotation={[0.25, 0, 0.6]}>
        <cylinderGeometry args={[0.1, 0.16, 1.3, segs]} />
      </mesh>
      <mesh material={bark} position={[0.45, 3.0, -0.2]} rotation={[-0.2, 0, -0.55]}>
        <cylinderGeometry args={[0.09, 0.14, 1.15, segs]} />
      </mesh>
      <mesh material={barkDark} position={[0.15, 3.4, 0.35]} rotation={[0.5, 0.2, 0.1]}>
        <cylinderGeometry args={[0.07, 0.1, 0.9, segs]} />
      </mesh>

      {/* foliage */}
      <group ref={canopy}>
        {clusters.map((c, i) => (
          <mesh
            key={i}
            ref={(el) => {
              clusterRefs.current[i] = el
            }}
            material={mats[c.mat]}
            position={c.p}
            scale={[1, 0.82, 1]}
          >
            <icosahedronGeometry args={[c.r, high ? 1 : 0]} />
          </mesh>
        ))}
      </group>

      {/* ——— treehouse (low in the canopy so it reads through the window) ——— */}
      <group ref={house} position={[-0.25, 1.75, 0.85]}>
        <mesh material={wood} position={[0, 0, 0]} castShadow>
          <boxGeometry args={[1.05, 0.07, 0.9]} />
        </mesh>
        {/* support braces into trunk */}
        <mesh material={woodDark} position={[0.35, -0.25, -0.15]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.55, 0.05, 0.05]} />
        </mesh>
        <mesh material={woodDark} position={[0.35, -0.25, 0.2]} rotation={[0, 0, 0.55]}>
          <boxGeometry args={[0.55, 0.05, 0.05]} />
        </mesh>

        {[
          [-0.45, 0.22, -0.38],
          [0.45, 0.22, -0.38],
          [-0.45, 0.22, 0.38],
          [0.45, 0.22, 0.38],
        ].map((p, i) => (
          <mesh key={i} material={woodDark} position={p as [number, number, number]}>
            <cylinderGeometry args={[0.028, 0.028, 0.45, 6]} />
          </mesh>
        ))}
        <mesh material={wood} position={[0, 0.42, -0.38]}>
          <boxGeometry args={[0.95, 0.04, 0.04]} />
        </mesh>
        <mesh material={wood} position={[0, 0.42, 0.38]}>
          <boxGeometry args={[0.95, 0.04, 0.04]} />
        </mesh>
        <mesh material={wood} position={[-0.45, 0.42, 0]}>
          <boxGeometry args={[0.04, 0.04, 0.76]} />
        </mesh>

        {/* cabin */}
        <mesh material={woodDark} position={[0, 0.38, -0.05]} castShadow>
          <boxGeometry args={[0.62, 0.5, 0.55]} />
        </mesh>
        {/* door */}
        <mesh material={wood} position={[0.22, 0.28, 0.23]}>
          <boxGeometry args={[0.16, 0.28, 0.02]} />
        </mesh>
        {/* roof */}
        <mesh material={barkDark} position={[0, 0.75, -0.05]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.55, 0.32, 4]} />
        </mesh>
        {/* chimney stub */}
        <mesh material={bark} position={[-0.18, 0.85, -0.12]}>
          <boxGeometry args={[0.1, 0.18, 0.1]} />
        </mesh>

        {/* warm window glow */}
        <mesh position={[0, 0.4, 0.235]}>
          <planeGeometry args={[0.16, 0.14]} />
          <meshStandardMaterial color="#ffc070" emissive="#ff9020" emissiveIntensity={1.1} />
        </mesh>
        <pointLight position={[0, 0.4, 0.3]} color="#ff9020" intensity={0.55} distance={2.2} decay={2} />

        {/* hanging lantern */}
        <mesh material={woodDark} position={[-0.4, 0.55, 0.35]}>
          <cylinderGeometry args={[0.008, 0.008, 0.25, 5]} />
        </mesh>
        <mesh position={[-0.4, 0.38, 0.35]}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#ffe0a0" emissive="#ffb040" emissiveIntensity={1.4} />
        </mesh>

        {/* tiny flag */}
        <mesh material={woodDark} position={[0.28, 0.95, -0.05]}>
          <cylinderGeometry args={[0.01, 0.01, 0.35, 5]} />
        </mesh>
        <mesh position={[0.38, 1.05, -0.05]}>
          <planeGeometry args={[0.16, 0.1]} />
          <meshLambertMaterial color="#c04040" side={THREE.DoubleSide} />
        </mesh>

        {/* shorter rope ladder down the trunk */}
        <mesh material={woodDark} position={[0.38, -0.85, 0.25]} rotation={[0.12, 0, 0.05]}>
          <cylinderGeometry args={[0.012, 0.012, 1.55, 5]} />
        </mesh>
        <mesh material={woodDark} position={[0.52, -0.85, 0.25]} rotation={[0.12, 0, -0.05]}>
          <cylinderGeometry args={[0.012, 0.012, 1.55, 5]} />
        </mesh>
        {[-0.2, -0.45, -0.7, -0.95, -1.2, -1.45].map((y, i) => (
          <mesh key={i} material={wood} position={[0.45, y, 0.28]}>
            <boxGeometry args={[0.16, 0.025, 0.04]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
