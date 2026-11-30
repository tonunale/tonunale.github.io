import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Phase } from '../experience/usePlayerMachine'
import { HUTCH } from './ComputerHutch'
import { createScreensaver } from './screensaver'

type Props = {
  phase: Phase
  onUseComputer?: () => void
}

function makeBrand(back = false) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 64
  const ctx = c.getContext('2d')!
  ctx.clearRect(0, 0, 256, 64)
  ctx.fillStyle = back ? 'rgba(0,0,0,0.38)' : 'rgba(124,129,139,0.95)'
  ctx.font = '500 16px IBM Plex Sans, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('Computer?', 128, 34)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Aura-style aluminum flat panel — stand, tilt, thin bezel.
 * Desk view runs an animated screensaver on the LCD.
 */
export function CrtTv({ phase, onUseComputer }: Props) {
  const glow = useRef<THREE.PointLight>(null)
  const panel = useRef<THREE.Group>(null)
  const saver = useMemo(() => createScreensaver(), [])
  const brandFront = useMemo(() => makeBrand(false), [])
  const brandBack = useMemo(() => makeBrand(true), [])

  useEffect(() => () => saver.dispose(), [saver])

  const alum = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c0c3c9',
        roughness: 0.34,
        metalness: 0.62,
      }),
    [],
  )
  const alumDark = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#acafb5',
        roughness: 0.4,
        metalness: 0.55,
      }),
    [],
  )
  const bezel = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#0b0c0f',
        roughness: 0.48,
        metalness: 0.28,
      }),
    [],
  )
  const baseEdge = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#6d7077',
        roughness: 0.5,
        metalness: 0.45,
      }),
    [],
  )
  const baseTop = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#c8cbd0',
        roughness: 0.28,
        metalness: 0.65,
      }),
    [],
  )

  const S = 0.002
  const panelW = 440 * S
  const panelH = 270 * S
  const panelD = 10 * S
  const screenW = 420 * S
  const screenH = 236 * S
  const tilt = (4 * Math.PI) / 180

  const neckH = 112 * S
  const baseW = 216 * S
  const baseD = 134 * S

  const hingeY = 0.02 + neckH
  const panelLocalY = 0.02
  const screenLocalY = panelH * 0.08
  const screenWorldY = hingeY + panelLocalY + screenLocalY

  const pos: [number, number, number] = [
    HUTCH.screen.x,
    HUTCH.deskY + HUTCH.T / 2,
    HUTCH.screen.z - 0.055,
  ]

  useFrame((state, delta) => {
    if (phase === 'desk') {
      saver.paint(state.clock.elapsedTime * 1000)
    }
    if (glow.current) {
      const t = state.clock.elapsedTime
      const g = (phase === 'desk' ? 0.38 : 0.18) + Math.sin(t * 1.8) * 0.04
      glow.current.intensity = THREE.MathUtils.damp(glow.current.intensity, g, 3, delta)
      glow.current.color.set(phase === 'desk' ? '#ff9a7a' : '#9bb6ff')
    }
    if (panel.current) {
      const breath = Math.sin(state.clock.elapsedTime * 0.32) * 0.006
      panel.current.rotation.x = -tilt + breath
    }
  })

  return (
    <group position={pos}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0.03]} renderOrder={-1}>
        <circleGeometry args={[0.34, 40]} />
        <meshBasicMaterial color="#000" transparent opacity={0.22} depthWrite={false} />
      </mesh>

      <mesh castShadow receiveShadow material={baseEdge} position={[0, 0.006, 0.02]} scale={[1, 1, baseD / baseW]}>
        <cylinderGeometry args={[baseW / 2, baseW / 2 + 0.008, 0.012, 40]} />
      </mesh>
      <mesh castShadow material={alumDark} position={[0, 0.014, 0.02]} scale={[1, 1, baseD / baseW]}>
        <cylinderGeometry args={[baseW / 2 - 0.004, baseW / 2 - 0.002, 0.008, 40]} />
      </mesh>
      <mesh castShadow material={baseTop} position={[0, 0.02, 0.02]} scale={[1, 1, baseD / baseW]}>
        <cylinderGeometry args={[baseW / 2 - 0.01, baseW / 2 - 0.01, 0.005, 40]} />
      </mesh>

      <RoundedBox
        args={[44 * S, neckH, 12 * S]}
        radius={0.006}
        smoothness={4}
        castShadow
        position={[0, 0.02 + neckH / 2, -0.055]}
        material={alumDark}
      />

      <RoundedBox
        args={[74 * S, 6 * S, 32 * S]}
        radius={0.004}
        smoothness={3}
        castShadow
        position={[0, hingeY, -0.055]}
        material={alum}
      />

      <group ref={panel} position={[0, hingeY, -0.055]} rotation={[-tilt, 0, 0]}>
        <RoundedBox
          args={[300 * S, 170 * S, 16 * S]}
          radius={0.014}
          smoothness={5}
          castShadow
          position={[0, panelLocalY + screenLocalY * 0.15, -0.012]}
          material={alum}
        />
        <mesh position={[0, panelLocalY + screenLocalY * 0.15, -0.012 - 8 * S - 0.001]}>
          <planeGeometry args={[0.16, 0.04]} />
          <meshStandardMaterial map={brandBack} transparent roughness={0.55} metalness={0.1} />
        </mesh>

        <RoundedBox
          args={[panelW, panelH, panelD]}
          radius={0.012}
          smoothness={6}
          castShadow
          position={[0, panelLocalY + screenLocalY, 0.02]}
          material={bezel}
        />

        <mesh position={[0, panelLocalY + screenLocalY, 0.02 + panelD / 2 + 0.0005]}>
          <planeGeometry args={[panelW * 0.992, panelH * 0.992]} />
          <meshBasicMaterial color="#1a1c22" />
        </mesh>

        <mesh
          position={[0, panelLocalY + screenLocalY + 0.008, 0.02 + panelD / 2 + 0.0012]}
          onClick={(e) => {
            if (phase !== 'desk' || !onUseComputer) return
            e.stopPropagation()
            onUseComputer()
          }}
          onPointerOver={(e) => {
            if (phase !== 'desk') return
            e.stopPropagation()
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto'
          }}
        >
          <planeGeometry args={[screenW, screenH]} />
          <meshBasicMaterial map={saver.texture} toneMapped={false} />
        </mesh>

        <mesh position={[0, panelLocalY + screenLocalY - panelH / 2 + 0.016, 0.02 + panelD / 2 + 0.0015]}>
          <planeGeometry args={[0.12, 0.026]} />
          <meshStandardMaterial map={brandFront} transparent roughness={0.5} />
        </mesh>
        <mesh
          position={[
            panelW / 2 - 0.04,
            panelLocalY + screenLocalY - panelH / 2 + 0.015,
            0.02 + panelD / 2 + 0.002,
          ]}
        >
          <sphereGeometry args={[0.0045, 12, 12]} />
          <meshStandardMaterial color="#e8eaee" emissive="#e8eaee" emissiveIntensity={0.9} />
        </mesh>
      </group>

      <pointLight
        ref={glow}
        position={[0, screenWorldY, 0.42]}
        color="#ff9a7a"
        intensity={0.32}
        distance={2.4}
        decay={2}
      />
    </group>
  )
}
