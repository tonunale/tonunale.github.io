import { useLayoutEffect, useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

type KeyDef = {
  label: string
  x: number
  z: number
  w?: number
  d?: number
}

/** Slim modern chiclet layout (world units). */
const ROWS: KeyDef[][] = [
  [
    { label: 'Esc', x: -0.3, z: -0.088, w: 0.034 },
    ...['F1', 'F2', 'F3', 'F4'].map((l, i) => ({ label: l, x: -0.22 + i * 0.036, z: -0.088, w: 0.032 })),
    ...['F5', 'F6', 'F7', 'F8'].map((l, i) => ({ label: l, x: -0.05 + i * 0.036, z: -0.088, w: 0.032 })),
    ...['F9', 'F10', 'F11', 'F12'].map((l, i) => ({ label: l, x: 0.12 + i * 0.036, z: -0.088, w: 0.032 })),
  ],
  [
    ...['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='].map((l, i) => ({
      label: l,
      x: -0.3 + i * 0.038,
      z: -0.048,
      w: 0.034,
    })),
    { label: 'Bk', x: 0.22, z: -0.048, w: 0.06 },
  ],
  [
    { label: 'Tab', x: -0.29, z: -0.01, w: 0.05 },
    ...['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']'].map((l, i) => ({
      label: l,
      x: -0.23 + i * 0.038,
      z: -0.01,
      w: 0.034,
    })),
    { label: '\\', x: 0.25, z: -0.01, w: 0.04 },
  ],
  [
    { label: 'Caps', x: -0.285, z: 0.028, w: 0.058 },
    ...['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'"].map((l, i) => ({
      label: l,
      x: -0.215 + i * 0.038,
      z: 0.028,
      w: 0.034,
    })),
    { label: 'Ent', x: 0.24, z: 0.028, w: 0.07 },
  ],
  [
    { label: 'Shift', x: -0.275, z: 0.066, w: 0.078 },
    ...['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'].map((l, i) => ({
      label: l,
      x: -0.195 + i * 0.038,
      z: 0.066,
      w: 0.034,
    })),
    { label: 'Shift', x: 0.22, z: 0.066, w: 0.09 },
  ],
  [
    { label: 'Ctrl', x: -0.29, z: 0.104, w: 0.045 },
    { label: 'Opt', x: -0.24, z: 0.104, w: 0.038 },
    { label: 'Cmd', x: -0.19, z: 0.104, w: 0.04 },
    { label: '', x: -0.02, z: 0.104, w: 0.22, d: 0.034 },
    { label: 'Cmd', x: 0.14, z: 0.104, w: 0.04 },
    { label: 'Opt', x: 0.19, z: 0.104, w: 0.038 },
    { label: 'Ctrl', x: 0.25, z: 0.104, w: 0.045 },
  ],
]

const ALL = ROWS.flat()
const UNIT = ALL.filter((k) => (k.w ?? 0.034) <= 0.036)
const SPECIAL = ALL.filter((k) => (k.w ?? 0.034) > 0.036)

function UnitKeys({ material }: { material: THREE.MeshStandardMaterial }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(0.032, 0.008, 0.03)
    g.translate(0, 0.004, 0)
    return g
  }, [])

  useLayoutEffect(() => {
    if (!ref.current) return
    const dummy = new THREE.Object3D()
    UNIT.forEach((def, i) => {
      dummy.position.set(def.x, 0.016, def.z)
      dummy.updateMatrix()
      ref.current!.setMatrixAt(i, dummy.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [])

  return <instancedMesh ref={ref} args={[geo, material, UNIT.length]} castShadow />
}

/** Low-profile charcoal aluminum keyboard with chiclet keys. */
export function Keyboard({ position }: { position: [number, number, number] }) {
  const shell = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2a2c30',
        roughness: 0.42,
        metalness: 0.55,
      }),
    [],
  )
  const plate = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1a1c20',
        roughness: 0.5,
        metalness: 0.4,
      }),
    [],
  )
  const keyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#3a3d44',
        roughness: 0.55,
        metalness: 0.15,
      }),
    [],
  )
  const keyDark = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#2e3138',
        roughness: 0.58,
        metalness: 0.12,
      }),
    [],
  )
  const accent = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4a90e8',
        emissive: '#2a60b0',
        emissiveIntensity: 0.45,
        roughness: 0.4,
      }),
    [],
  )

  return (
    <group position={position} rotation={[-0.06, 0, 0]}>
      <RoundedBox args={[0.7, 0.018, 0.255]} radius={0.012} smoothness={4} castShadow receiveShadow position={[0, 0.009, 0]} material={shell} />
      <mesh material={plate} position={[0, 0.017, -0.005]}>
        <boxGeometry args={[0.66, 0.003, 0.2]} />
      </mesh>

      <UnitKeys material={keyMat} />

      {SPECIAL.map((def, i) => (
        <mesh
          key={`${def.label}-${i}`}
          castShadow
          material={def.label === '' || def.label.length > 2 ? keyDark : keyMat}
          position={[def.x, 0.02, def.z]}
        >
          <boxGeometry args={[def.w ?? 0.034, 0.008, def.d ?? 0.03]} />
        </mesh>
      ))}

      {/* touch ID / power strip */}
      <mesh material={accent} position={[0.28, 0.022, -0.088]}>
        <boxGeometry args={[0.028, 0.003, 0.014]} />
      </mesh>

      {/* feet */}
      {[-0.28, 0.28].map((x) => (
        <mesh key={x} position={[x, 0.003, 0.1]}>
          <cylinderGeometry args={[0.01, 0.01, 0.004, 10]} />
          <meshStandardMaterial color="#111" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}
