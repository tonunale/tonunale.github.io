import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { Phase } from '../experience/usePlayerMachine'

type Props = {
  phase?: Phase
}

/**
 * First-person hands with idle fidget at the desk.
 */
export function UserHands({ phase = 'desk' }: Props) {
  const handsRef = useRef<THREE.Group>(null)
  const leftRef = useRef<THREE.Group>(null)
  const rightRef = useRef<THREE.Group>(null)
  const { camera } = useThree()
  const reach = useRef(0)
  const idle = useRef(0)

  const skin = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#d4a07a', roughness: 0.7 }),
    [],
  )
  const sleeve = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#3a5578', roughness: 0.78 }),
    [],
  )

  const forward = useMemo(() => new THREE.Vector3(), [])
  const right = useMemo(() => new THREE.Vector3(), [])
  const up = useMemo(() => new THREE.Vector3(), [])
  const pos = useMemo(() => new THREE.Vector3(), [])

  useFrame((state, delta) => {
    const g = handsRef.current
    if (!g) return
    idle.current = state.clock.elapsedTime

    camera.getWorldDirection(forward)
    right.crossVectors(forward, camera.up).normalize()
    up.copy(camera.up).normalize()
    pos
      .copy(camera.position)
      .addScaledVector(forward, 0.5)
      .addScaledVector(up, -0.38)
    g.position.copy(pos)
    g.quaternion.copy(camera.quaternion)

    reach.current = THREE.MathUtils.damp(reach.current, 0, 2.6, delta)
    const r = reach.current
    const t = idle.current

    const fidget = phase === 'desk' ? 1 : 0.15
    const lx = Math.sin(t * 1.1) * 0.006 * fidget
    const ly = Math.sin(t * 0.85 + 0.4) * 0.004 * fidget
    const rx = Math.sin(t * 0.95 + 1.2) * 0.005 * fidget
    const ry = Math.sin(t * 1.05 + 0.8) * 0.004 * fidget

    if (leftRef.current) {
      leftRef.current.position.set(
        THREE.MathUtils.lerp(-0.17, -0.28, r) + lx,
        THREE.MathUtils.lerp(0.01, 0.06, r) + ly,
        THREE.MathUtils.lerp(0.04, 0.12, r),
      )
      leftRef.current.rotation.set(
        THREE.MathUtils.lerp(0.35, 0.12, r) + Math.sin(t * 0.7) * 0.02 * fidget,
        THREE.MathUtils.lerp(0.12, 0.48, r),
        THREE.MathUtils.lerp(0.18, 0.38, r),
      )
    }
    if (rightRef.current) {
      rightRef.current.position.set(
        THREE.MathUtils.lerp(0.19, 0.26, r * 0.7) + rx,
        THREE.MathUtils.lerp(0.01, 0.025, r) + ry,
        THREE.MathUtils.lerp(0.06, 0.1, r * 0.7),
      )
      rightRef.current.rotation.set(
        THREE.MathUtils.lerp(0.4, 0.58, r) + Math.sin(t * 0.65 + 1) * 0.02 * fidget,
        THREE.MathUtils.lerp(-0.18, -0.38, r),
        THREE.MathUtils.lerp(-0.22, -0.08, r),
      )
    }
  })

  return (
    <group ref={handsRef}>
      <group ref={leftRef} position={[-0.17, 0.01, 0.04]} rotation={[0.35, 0.12, 0.18]}>
        <mesh material={sleeve} position={[0, 0, -0.11]}>
          <capsuleGeometry args={[0.032, 0.12, 3, 6]} />
        </mesh>
        <mesh material={skin} position={[0, -0.01, 0.02]}>
          <sphereGeometry args={[0.042, 10, 8]} />
        </mesh>
        {[-0.022, 0, 0.022].map((x, i) => (
          <mesh key={i} material={skin} position={[x, -0.012, 0.065]} rotation={[0.4, 0, 0]}>
            <capsuleGeometry args={[0.009, 0.035, 2, 5]} />
          </mesh>
        ))}
      </group>

      <group ref={rightRef} position={[0.19, 0.01, 0.06]} rotation={[0.4, -0.18, -0.22]}>
        <mesh material={sleeve} position={[0, 0, -0.11]}>
          <capsuleGeometry args={[0.032, 0.12, 3, 6]} />
        </mesh>
        <mesh material={skin} position={[0, -0.01, 0.02]}>
          <sphereGeometry args={[0.042, 10, 8]} />
        </mesh>
        {[-0.022, 0, 0.022].map((x, i) => (
          <mesh key={i} material={skin} position={[x, -0.012, 0.065]} rotation={[0.45, 0, 0]}>
            <capsuleGeometry args={[0.009, 0.035, 2, 5]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}
