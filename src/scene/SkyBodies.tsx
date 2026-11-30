import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { TimeOfDay } from '../experience/usePlayerMachine'
import { QUALITY } from './quality'

/** Distant clouds + haze only. Sun/moon are WindowCelestials. */
export function SkyBodies({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const clouds = useRef<THREE.Group>(null)

  const cloudMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#f4f7fb',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    [],
  )
  const hazeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#b8d0a8',
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      }),
    [],
  )

  const puffs = useMemo(() => {
    const n = QUALITY.treeDetail === 'high' ? 7 : 5
    return Array.from({ length: n }, (_, i) => ({
      x: -2.2 + (i % 4) * 1.2,
      y: 2.55 + (i % 3) * 0.3,
      z: -0.15,
      s: 0.35 + (i % 3) * 0.12,
      speed: 0.035 + (i % 4) * 0.012,
      phase: i * 1.1,
    }))
  }, [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const night = timeOfDay === 'night'
    const afternoon = timeOfDay === 'afternoon'
    if (!clouds.current) return
    cloudMat.color.set(night ? '#4a5068' : afternoon ? '#e8c8b8' : '#ffffff')
    cloudMat.opacity = night ? 0.2 : afternoon ? 0.4 : 0.5
    hazeMat.color.set(night ? '#203040' : afternoon ? '#c07050' : '#b8d0a8')
    hazeMat.opacity = night ? 0.12 : afternoon ? 0.25 : 0.18
    clouds.current.children.forEach((child, i) => {
      const p = puffs[i]
      if (!p) return
      let x = p.x + Math.sin(t * p.speed + p.phase) * 0.5
      while (x > 2.4) x -= 4.8
      while (x < -2.4) x += 4.8
      child.position.set(x, p.y + Math.sin(t * 0.2 + p.phase) * 0.05, p.z)
      const s = p.s * (1 + Math.sin(t * 0.15 + p.phase) * 0.04)
      child.scale.set(s * 1.5, s * 0.65, s)
    })
  })

  return (
    <group>
      <group ref={clouds}>
        {puffs.map((p, i) => (
          <mesh key={i} position={[p.x, p.y, p.z]} material={cloudMat} renderOrder={2}>
            <sphereGeometry args={[0.4, 8, 6]} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 0.6, 0.5]} rotation={[-0.08, 0, 0]} material={hazeMat}>
        <planeGeometry args={[16, 1.4]} />
      </mesh>
    </group>
  )
}
