import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

/** Modern wireless optical mouse — graphite shell, scroll wheel, soft LED. */
export function DeskMouse({ position }: { position: [number, number, number] }) {
  const led = useRef<THREE.MeshStandardMaterial>(null)

  const shell = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2c2e34',
        roughness: 0.38,
        metalness: 0.35,
      }),
    [],
  )
  const soft = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#22242a',
        roughness: 0.55,
        metalness: 0.15,
      }),
    [],
  )
  const wheel = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1a1c20',
        roughness: 0.45,
        metalness: 0.4,
      }),
    [],
  )

  useFrame((state) => {
    if (!led.current) return
    led.current.emissiveIntensity = 0.55 + Math.sin(state.clock.elapsedTime * 2.2) * 0.15
  })

  return (
    <group position={position} rotation={[0, -0.2, 0]}>
      {/* main body */}
      <mesh castShadow material={shell} position={[0, 0.018, 0.005]} scale={[1, 0.62, 1.35]}>
        <sphereGeometry args={[0.042, 24, 18]} />
      </mesh>
      {/* palm rest flattening */}
      <RoundedBox
        args={[0.07, 0.02, 0.09]}
        radius={0.012}
        smoothness={4}
        castShadow
        position={[0, 0.012, 0.01]}
        material={shell}
      />

      {/* left / right buttons */}
      <mesh material={soft} position={[-0.015, 0.03, -0.018]} scale={[0.85, 0.28, 1.05]} rotation={[0.08, 0, 0]}>
        <sphereGeometry args={[0.02, 16, 12]} />
      </mesh>
      <mesh material={soft} position={[0.015, 0.03, -0.018]} scale={[0.85, 0.28, 1.05]} rotation={[0.08, 0, 0]}>
        <sphereGeometry args={[0.02, 16, 12]} />
      </mesh>
      {/* seam */}
      <mesh position={[0, 0.034, -0.016]}>
        <boxGeometry args={[0.0025, 0.008, 0.038]} />
        <meshStandardMaterial color="#15171b" />
      </mesh>

      {/* scroll wheel */}
      <mesh material={wheel} position={[0, 0.036, -0.002]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.007, 0.007, 0.012, 16]} />
      </mesh>
      <mesh position={[0, 0.036, -0.002]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.0075, 0.0012, 8, 16]} />
        <meshStandardMaterial color="#555" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* DPI LED */}
      <mesh position={[0, 0.008, 0.052]}>
        <sphereGeometry args={[0.0035, 10, 10]} />
        <meshStandardMaterial
          ref={led}
          color="#5ab0ff"
          emissive="#3a90ff"
          emissiveIntensity={0.6}
          roughness={0.3}
        />
      </mesh>

      {/* PTFE feet hint */}
      {([-0.018, 0.018] as const).map((x) => (
        <mesh key={x} position={[x, 0.0015, 0.01]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.01, 12]} />
          <meshStandardMaterial color="#d8dce2" roughness={0.25} metalness={0.1} />
        </mesh>
      ))}
    </group>
  )
}
