import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'

type CaseInfo = {
  label: string
  color: string
  accent: string
}

const CASES: CaseInfo[] = [
  { label: 'PORTFOLIO', color: '#111214', accent: '#c9a227' },
  { label: 'DEMOS', color: '#1a2230', accent: '#7eb0e0' },
  { label: 'SKETCHES', color: '#2a1e18', accent: '#d4a574' },
  { label: 'ARCHIVE', color: '#1c1a24', accent: '#b8a0d8' },
  { label: 'EXTRAS', color: '#182018', accent: '#8fbf88' },
  { label: 'B-SIDES', color: '#241818', accent: '#e09090' },
  { label: 'WIP', color: '#1a1a1c', accent: '#aaaaaa' },
  { label: 'REF', color: '#1e2430', accent: '#90b8d0' },
]

function JewelCase({
  info,
  position,
}: {
  info: CaseInfo
  position: [number, number, number]
}) {
  const cover = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = info.color
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = info.accent
    ctx.lineWidth = 4
    ctx.strokeRect(16, 16, 224, 224)
    ctx.fillStyle = info.accent
    ctx.font = '700 28px Bebas Neue, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(info.label, 128, 120)
    ctx.fillStyle = '#888'
    ctx.font = '400 14px Share Tech Mono, monospace'
    ctx.fillText('DISC', 128, 150)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [info])

  // Standing jewel case: thin X, tall Y, deep Z (spine faces +X-ish when rotated)
  return (
    <group position={position} rotation={[0, 0.08, 0]}>
      {/* clear plastic shell */}
      <mesh castShadow>
        <boxGeometry args={[0.1, 0.5, 0.56]} />
        <meshPhysicalMaterial
          color="#d8dde6"
          metalness={0.05}
          roughness={0.15}
          transparent
          opacity={0.35}
          transmission={0.4}
          thickness={0.2}
        />
      </mesh>
      {/* booklet / inlay */}
      <mesh position={[0.02, 0, 0]} castShadow>
        <boxGeometry args={[0.04, 0.46, 0.52]} />
        <meshStandardMaterial map={cover} roughness={0.65} />
      </mesh>
      {/* spine strip */}
      <mesh position={[0, 0, -0.275]}>
        <boxGeometry args={[0.09, 0.48, 0.01]} />
        <meshStandardMaterial color={info.color} roughness={0.7} />
      </mesh>
    </group>
  )
}

export function CdShelf({ position = [2.35, 0, -0.85] as [number, number, number] }) {
  const wood = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4e3b2c',
        roughness: 0.8,
        metalness: 0.04,
      }),
    [],
  )

  const shelfYs = [0.35, 0.95, 1.55]
  const perShelf = [CASES.slice(0, 3), CASES.slice(3, 6), CASES.slice(5, 8)]

  return (
    <group position={position} rotation={[0, -0.45, 0]}>
      <mesh castShadow receiveShadow material={wood} position={[0, 1.05, 0]}>
        <boxGeometry args={[1.05, 2.0, 0.42]} />
      </mesh>
      <mesh material={wood} position={[0, 1.05, -0.18]}>
        <boxGeometry args={[0.98, 1.92, 0.04]} />
      </mesh>

      {shelfYs.map((y, i) => {
        const nodes: ReactNode[] = []
        perShelf[i].forEach((info, idx) => {
          const x = -0.32 + idx * 0.28
          nodes.push(
            <JewelCase key={`${i}-${info.label}`} info={info} position={[x, y + 0.28, 0.02]} />,
          )
        })
        return (
          <group key={y}>
            <mesh castShadow receiveShadow material={wood} position={[0, y, 0.02]}>
              <boxGeometry args={[0.98, 0.04, 0.36]} />
            </mesh>
            {nodes}
          </group>
        )
      })}

      <mesh castShadow material={wood} position={[0, 2.08, 0.02]}>
        <boxGeometry args={[1.1, 0.05, 0.44]} />
      </mesh>
    </group>
  )
}
