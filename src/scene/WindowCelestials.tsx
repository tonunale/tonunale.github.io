import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import type { TimeOfDay } from '../experience/usePlayerMachine'

type Props = {
  timeOfDay: TimeOfDay
  /** World position of the window opening center */
  position: [number, number, number]
  width: number
  height: number
}

/**
 * Sun / moon discs in the window opening (left side, clear of the CRT).
 * No full-window backdrop — outdoor tree + treehouse stay visible.
 */
export function WindowCelestials({ timeOfDay, position }: Props) {
  const sun = useRef<THREE.Mesh>(null)
  const sunGlow = useRef<THREE.Mesh>(null)
  const moon = useRef<THREE.Mesh>(null)
  const moonGlow = useRef<THREE.Mesh>(null)

  const sunMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffe566', toneMapped: false, depthWrite: false }),
    [],
  )
  const glowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#ffd080',
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )
  const moonMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#f5f7ff', toneMapped: false, depthWrite: false }),
    [],
  )
  const moonGlowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: '#b8c8ff',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const night = timeOfDay === 'night'
    const afternoon = timeOfDay === 'afternoon'

    // Far left + high — clear of the CRT; treehouse reads on the right
    const sunX = afternoon ? -0.52 : -0.55
    const sunY = afternoon ? -0.08 : 0.28
    const moonX = -0.55
    const moonY = 0.26

    if (sun.current && sunGlow.current) {
      sun.current.visible = !night
      sunGlow.current.visible = !night
      sun.current.position.set(sunX, sunY, 0.02)
      sunGlow.current.position.set(sunX, sunY, 0.01)
      sunMat.color.set(afternoon ? '#ff9a3a' : '#ffe566')
      glowMat.color.set(afternoon ? '#ff6020' : '#ffd060')
      glowMat.opacity = afternoon ? 0.75 : 0.6
      const pulse = 1 + Math.sin(t * 0.8) * 0.04
      sun.current.scale.setScalar(pulse)
      sunGlow.current.scale.setScalar(pulse)
    }
    if (moon.current && moonGlow.current) {
      moon.current.visible = night
      moonGlow.current.visible = night
      moon.current.position.set(moonX, moonY, 0.02)
      moonGlow.current.position.set(moonX, moonY, 0.01)
      const pulse = 1 + Math.sin(t * 0.5) * 0.03
      moon.current.scale.setScalar(pulse)
      moonGlow.current.scale.setScalar(pulse)
    }
  })

  return (
    <group position={position}>
      <mesh ref={sunGlow} material={glowMat} renderOrder={1}>
        <circleGeometry args={[0.36, 32]} />
      </mesh>
      <mesh ref={sun} material={sunMat} renderOrder={2}>
        <circleGeometry args={[0.18, 32]} />
      </mesh>

      <mesh ref={moonGlow} material={moonGlowMat} renderOrder={1}>
        <circleGeometry args={[0.32, 32]} />
      </mesh>
      <mesh ref={moon} material={moonMat} renderOrder={2}>
        <circleGeometry args={[0.16, 32]} />
      </mesh>
    </group>
  )
}
