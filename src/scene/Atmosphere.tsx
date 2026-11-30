import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { QUALITY } from './quality'
import type { TimeOfDay } from '../experience/usePlayerMachine'

/**
 * Floating dust motes in the sun shafts — cheap Points, no textures.
 */
export function DustMotes({
  count = QUALITY.treeDetail === 'high' ? 90 : 48,
  timeOfDay = 'afternoon',
}: {
  count?: number
  timeOfDay?: TimeOfDay
}) {
  const points = useRef<THREE.Points>(null)
  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 1.6
      positions[i * 3 + 1] = 0.5 + Math.random() * 1.6
      positions[i * 3 + 2] = -1.1 + Math.random() * 1.8
      speeds[i] = 0.35 + Math.random() * 0.7
    }
    return { positions, speeds }
  }, [count])

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [positions])

  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: '#ffe8c0',
        size: 0.018,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    [],
  )

  useFrame((state, delta) => {
    if (!points.current) return
    const attr = points.current.geometry.attributes.position as THREE.BufferAttribute
    const arr = attr.array as Float32Array
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      arr[i3 + 1] += Math.sin(t * speeds[i] + i) * delta * 0.04
      arr[i3] += Math.cos(t * speeds[i] * 0.7 + i * 0.3) * delta * 0.025
      arr[i3 + 2] += Math.sin(t * 0.2 + i) * delta * 0.015
      if (arr[i3 + 1] > 2.2) arr[i3 + 1] = 0.55
      if (arr[i3 + 1] < 0.45) arr[i3 + 1] = 2.1
    }
    attr.needsUpdate = true
    const night = timeOfDay === 'night'
    const afternoon = timeOfDay === 'afternoon'
    mat.color.set(night ? '#c8d0ff' : afternoon ? '#ffc090' : '#ffe8c0')
    mat.opacity = (night ? 0.12 : afternoon ? 0.32 : 0.45) + Math.sin(t * 0.6) * 0.1
  })

  return <points ref={points} geometry={geo} material={mat} frustumCulled={false} />
}

/** Warm key light that breathes; day / afternoon / night moods. */
export function LivingSun({
  castShadow,
  shadowMap,
  timeOfDay = 'afternoon',
}: {
  castShadow: boolean
  shadowMap: number
  timeOfDay?: TimeOfDay
}) {
  const light = useRef<THREE.DirectionalLight>(null)
  const fill = useRef<THREE.PointLight>(null)
  const hemi = useRef<THREE.HemisphereLight>(null)
  const ambient = useRef<THREE.AmbientLight>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const night = timeOfDay === 'night'
    const afternoon = timeOfDay === 'afternoon'
    const pulse = 1 + Math.sin(t * 0.35) * 0.08 + Math.sin(t * 0.11) * 0.05
    if (light.current) {
      light.current.intensity = (night ? 0.28 : afternoon ? 0.85 : 1.25) * pulse
      light.current.color.set(night ? '#8899cc' : afternoon ? '#ff8a55' : '#fff2c8')
      light.current.position.x = 0.35 + Math.sin(t * 0.12) * 0.15
      light.current.position.y =
        (night ? 2.2 : afternoon ? 2.7 : 3.7) + Math.sin(t * 0.18) * 0.08
    }
    if (fill.current) {
      fill.current.intensity = (night ? 0.2 : afternoon ? 0.4 : 0.28) + Math.sin(t * 0.9) * 0.03
      fill.current.color.set(night ? '#6070b0' : afternoon ? '#ff7040' : '#ffb070')
    }
    if (hemi.current) {
      hemi.current.color.set(night ? '#304060' : afternoon ? '#c090b0' : '#c8d8f0')
      hemi.current.groundColor.set(night ? '#101018' : afternoon ? '#2a1810' : '#3a2a18')
      hemi.current.intensity = night ? 0.18 : afternoon ? 0.3 : 0.38
    }
    if (ambient.current) {
      ambient.current.intensity = night ? 0.12 : afternoon ? 0.2 : 0.32
      ambient.current.color.set(night ? '#a0b0d0' : afternoon ? '#d8b0a0' : '#e8dcc8')
    }
  })

  return (
    <>
      <ambientLight ref={ambient} intensity={0.28} color="#e8dcc8" />
      <hemisphereLight ref={hemi} args={['#c8d8f0', '#3a2a18', 0.35]} />
      <directionalLight
        ref={light}
        castShadow={castShadow}
        position={[0.4, 3.5, -3.0]}
        intensity={1.15}
        color="#ffe2b0"
        shadow-mapSize={[shadowMap, shadowMap]}
        shadow-camera-near={1}
        shadow-camera-far={14}
        shadow-camera-left={-3.5}
        shadow-camera-right={3.5}
        shadow-camera-top={3}
        shadow-camera-bottom={-2}
        shadow-bias={-0.0002}
      />
      <pointLight
        ref={fill}
        position={[0.2, 1.32, 0.9]}
        intensity={0.3}
        color="#ffb070"
        distance={3.2}
        decay={2}
      />
      <pointLight position={[0, 1.9, -1.0]} intensity={0.18} color="#a8c8e8" distance={4} decay={2} />
    </>
  )
}

/** Shared leaf flicker value for sun-ray opacity sync (module-level, updated by Tree). */
export const leafFlicker = { value: 0.55 }
