import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { HUTCH } from './ComputerHutch'

type Props = {
  /** 0..1 woofer pulse from music analyser */
  audioLevel?: number
}

/** Matched beige multimedia speakers — woofers pulse with audio FFT. */
export function Speakers({ audioLevel = 0 }: Props) {
  const leftWoofer = useRef<THREE.Mesh>(null)
  const rightWoofer = useRef<THREE.Mesh>(null)
  const leftCone = useRef<THREE.Mesh>(null)
  const rightCone = useRef<THREE.Mesh>(null)
  const level = useRef(0)

  const beige = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#e4dcc8',
        roughness: 0.72,
        metalness: 0.04,
      }),
    [],
  )
  const grille = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2a2c30', roughness: 0.9 }),
    [],
  )
  const dark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#1a1c20', roughness: 0.6 }),
    [],
  )

  useFrame(() => {
    // Soft music still needs a readable pulse — boost low analyser levels
    const boosted = Math.min(1, Math.pow(audioLevel, 0.65) * 1.55)
    level.current = THREE.MathUtils.lerp(level.current, boosted, 0.4)
    const s = 1 + level.current * 0.38
    const zPush = level.current * 0.012
    for (const mesh of [leftWoofer.current, rightWoofer.current]) {
      if (!mesh) continue
      mesh.scale.set(s, 1, s)
      mesh.position.z = 0.12 + zPush
    }
    for (const mesh of [leftCone.current, rightCone.current]) {
      if (!mesh) continue
      mesh.scale.setScalar(1 + level.current * 0.22)
      mesh.position.z = 0.13 + zPush * 1.2
    }
  })

  const deskTop = HUTCH.deskY + HUTCH.T / 2
  const z = -0.08

  const unit = (side: -1 | 1, woofer: typeof leftWoofer, cone: typeof leftCone) => (
    <group position={[side * 0.58, deskTop, z]}>
      <mesh castShadow receiveShadow material={beige} position={[0, 0.015, 0]}>
        <boxGeometry args={[0.16, 0.03, 0.18]} />
      </mesh>
      <mesh castShadow receiveShadow material={beige} position={[0, 0.19, 0]}>
        <boxGeometry args={[0.18, 0.32, 0.2]} />
      </mesh>
      <mesh material={beige} position={[0, 0.19, 0.105]}>
        <boxGeometry args={[0.16, 0.3, 0.02]} />
      </mesh>
      <mesh ref={woofer} material={grille} position={[0, 0.15, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.02, 20]} />
      </mesh>
      <mesh ref={cone} material={dark} position={[0, 0.15, 0.13]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.01, 12]} />
      </mesh>
      <mesh material={grille} position={[0, 0.27, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.016, 14]} />
      </mesh>
      <mesh position={[side * -0.05, 0.05, 0.12]}>
        <sphereGeometry args={[0.006, 8, 8]} />
        <meshStandardMaterial color="#40e070" emissive="#20a040" emissiveIntensity={0.8} />
      </mesh>
    </group>
  )

  return (
    <group>
      {unit(-1, leftWoofer, leftCone)}
      {unit(1, rightWoofer, rightCone)}
    </group>
  )
}
