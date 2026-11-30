import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'

type Book = {
  title: string
  height: number
  depth: number
  thickness: number
  color: string
  spine: string
}

const PLACEHOLDER_BOOKS: Book[] = [
  { title: 'Signal', height: 0.34, depth: 0.22, thickness: 0.055, color: '#4a2f28', spine: '#d7c4a8' },
  { title: 'Night Route', height: 0.3, depth: 0.2, thickness: 0.04, color: '#1f3348', spine: '#c9d4e0' },
  { title: 'Archive', height: 0.38, depth: 0.24, thickness: 0.07, color: '#5c3d1e', spine: '#e6d3a8' },
  { title: 'Desk Notes', height: 0.28, depth: 0.18, thickness: 0.035, color: '#2e3d32', spine: '#c8d5c4' },
  { title: 'Volume II', height: 0.36, depth: 0.23, thickness: 0.06, color: '#3a2a45', spine: '#d8c8e0' },
  { title: 'Field Guide', height: 0.32, depth: 0.21, thickness: 0.048, color: '#6b4423', spine: '#efd7b5' },
  { title: 'Static', height: 0.29, depth: 0.19, thickness: 0.038, color: '#222428', spine: '#b8bcc4' },
  { title: 'Placeholder', height: 0.35, depth: 0.22, thickness: 0.052, color: '#4e1f1f', spine: '#e8cfcf' },
  { title: 'Drafts', height: 0.27, depth: 0.17, thickness: 0.03, color: '#31485a', spine: '#c5d8e8' },
  { title: 'Index', height: 0.33, depth: 0.2, thickness: 0.045, color: '#3d4a2e', spine: '#d5e0c8' },
]

function BookMesh({ book, x, y, z }: { book: Book; x: number; y: number; z: number }) {
  return (
    <group position={[x, y + book.height / 2, z]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[book.thickness, book.height, book.depth]} />
        <meshStandardMaterial color={book.color} roughness={0.85} metalness={0.02} />
      </mesh>
      <mesh position={[0, 0, book.depth / 2 + 0.001]}>
        <planeGeometry args={[book.thickness * 0.85, book.height * 0.55]} />
        <meshStandardMaterial color={book.spine} roughness={0.9} />
      </mesh>
    </group>
  )
}

export function BookShelf({ position = [-2.85, 0, -1.35] as [number, number, number] }) {
  const wood = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#5a4332',
        roughness: 0.78,
        metalness: 0.05,
      }),
    [],
  )

  const shelves = [0.2, 0.75, 1.3]
  const rows = [
    PLACEHOLDER_BOOKS.slice(0, 5),
    PLACEHOLDER_BOOKS.slice(5, 10),
    PLACEHOLDER_BOOKS.slice(0, 4).reverse(),
  ]

  return (
    <group position={position} rotation={[0, 0.4, 0]}>
      <mesh castShadow receiveShadow material={wood} position={[0, 1.0, 0]}>
        <boxGeometry args={[1.35, 1.9, 0.38]} />
      </mesh>
      <mesh
        position={[0, 1.0, -0.16]}
        material={
          new THREE.MeshStandardMaterial({ color: '#3f2f24', roughness: 0.85, metalness: 0.04 })
        }
      >
        <boxGeometry args={[1.28, 1.82, 0.04]} />
      </mesh>

      {shelves.map((y, i) => {
        const nodes: ReactNode[] = []
        let cursor = 0
        rows[i].forEach((book, idx) => {
          const x = -0.52 + cursor + book.thickness / 2
          nodes.push(<BookMesh key={`${i}-${idx}`} book={book} x={x} y={y + 0.02} z={0.02} />)
          cursor += book.thickness + 0.012
        })
        return (
          <group key={y}>
            <mesh castShadow receiveShadow material={wood} position={[0, y, 0.02]}>
              <boxGeometry args={[1.28, 0.04, 0.34]} />
            </mesh>
            {nodes}
          </group>
        )
      })}

      <mesh castShadow material={wood} position={[0, 1.96, 0.02]}>
        <boxGeometry args={[1.42, 0.06, 0.4]} />
      </mesh>
    </group>
  )
}
