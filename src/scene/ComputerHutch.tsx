import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import { Keyboard } from './Keyboard'
import { DeskMouse } from './Mouse'
import { Speakers } from './Speakers'

const WOOD = '#c99558'
const WOOD_DARK = '#a87840'
const BEIGE = '#e8e0d0'
const BEIGE_DARK = '#cfc5b2'

/**
 * Desk layout constants.
 * HUTCH.screen = CRT phosphor world center (camera look-at / zoom target).
 */
export const HUTCH = {
  W: 2.2,
  D: 0.9,
  T: 0.05,
  deskY: 0.74,
  /** Exact LCD center — keep in sync with CrtTv (Aura flat panel) */
  screen: new THREE.Vector3(0, 1.12, 0.02),
}

function woodMat(color: string) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.84, metalness: 0.02 })
}

function Board({
  size,
  position,
  material,
}: {
  size: [number, number, number]
  position: [number, number, number]
  material: THREE.Material
}) {
  return (
    <mesh castShadow receiveShadow material={material} position={position}>
      <boxGeometry args={size} />
    </mesh>
  )
}

/** Flat Y2K computer desk with CRT + side speakers. */
export function ComputerHutch({
  children,
  audioLevel = 0,
}: {
  children?: ReactNode
  audioLevel?: number
}) {
  const wood = useMemo(() => woodMat(WOOD), [])
  const woodDark = useMemo(() => woodMat(WOOD_DARK), [])
  const beige = useMemo(
    () => new THREE.MeshStandardMaterial({ color: BEIGE, roughness: 0.7, metalness: 0.04 }),
    [],
  )
  const beigeDark = useMemo(
    () => new THREE.MeshStandardMaterial({ color: BEIGE_DARK, roughness: 0.75, metalness: 0.04 }),
    [],
  )

  const { W, D, T, deskY } = HUTCH

  return (
    <group>
      <Board size={[W, T, D]} position={[0, deskY, 0]} material={wood} />
      <Board size={[W, 0.03, 0.03]} position={[0, deskY - 0.01, D / 2 - 0.01]} material={woodDark} />

      {[
        [-W / 2 + 0.08, deskY / 2, -D / 2 + 0.08],
        [W / 2 - 0.08, deskY / 2, -D / 2 + 0.08],
        [-W / 2 + 0.08, deskY / 2, D / 2 - 0.08],
        [W / 2 - 0.08, deskY / 2, D / 2 - 0.08],
      ].map((p, i) => (
        <Board key={i} size={[0.07, deskY, 0.07]} position={p as [number, number, number]} material={woodDark} />
      ))}

      <Board size={[W - 0.2, T, D - 0.25]} position={[0, 0.28, -0.05]} material={wood} />
      <Board size={[W - 0.15, 0.35, T]} position={[0, 0.48, -D / 2 + 0.04]} material={woodDark} />

      {/* speakers flank the monitor */}
      <Speakers audioLevel={audioLevel} />

      <mesh castShadow position={[1.02, deskY + 0.06, 0.28]}>
        <cylinderGeometry args={[0.045, 0.04, 0.09, 12]} />
        <meshStandardMaterial color="#c8b090" roughness={0.7} />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[1.02 + (i - 1) * 0.015, deskY + 0.14, 0.28]}>
          <cylinderGeometry args={[0.006, 0.006, 0.11, 6]} />
          <meshStandardMaterial color={['#222', '#1a4a8a', '#8a2020'][i]} />
        </mesh>
      ))}

      <Keyboard position={[-0.08, deskY + 0.012, 0.34]} />
      <DeskMouse position={[0.42, deskY + 0.012, 0.34]} />

      <mesh castShadow material={beige} position={[-0.7, 0.42, 0]}>
        <boxGeometry args={[0.55, 0.2, 0.45]} />
      </mesh>
      <mesh material={beigeDark} position={[-0.7, 0.46, 0.23]}>
        <boxGeometry args={[0.4, 0.03, 0.02]} />
      </mesh>

      <mesh castShadow material={beige} position={[0.75, 0.4, -0.05]}>
        <boxGeometry args={[0.32, 0.7, 0.5]} />
      </mesh>
      <mesh position={[0.75, 0.65, 0.21]}>
        <boxGeometry args={[0.24, 0.06, 0.02]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <mesh position={[0.75, 0.55, 0.21]}>
        <boxGeometry args={[0.24, 0.04, 0.02]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0.65, 0.2, 0.21]}>
        <cylinderGeometry args={[0.02, 0.02, 0.02, 12]} />
        <meshStandardMaterial color="#3a6ea5" emissive="#1a4080" emissiveIntensity={0.45} />
      </mesh>

      {children}
    </group>
  )
}
