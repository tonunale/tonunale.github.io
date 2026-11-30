import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { CrtTv } from './CrtTv'
import { ComputerHutch, HUTCH } from './ComputerHutch'
import { UserHands } from './UserFigure'
import { Room } from './Room'
import { DustMotes, LivingSun } from './Atmosphere'
import { QUALITY } from './quality'
import type { Phase, TimeOfDay } from '../experience/usePlayerMachine'

type SceneProps = {
  phase: Phase
  timeOfDay: TimeOfDay
  audioLevel: number
  onUseComputer: () => void
}

const DESK_CAM = new THREE.Vector3(0.05, 1.22, 1.45)
const DESK_LOOK = new THREE.Vector3(0, 1.12, -0.05)

const TV_LOOK = new THREE.Vector3(HUTCH.screen.x, HUTCH.screen.y + 0.01, HUTCH.screen.z)
const TV_CAM = new THREE.Vector3(HUTCH.screen.x, HUTCH.screen.y + 0.02, HUTCH.screen.z + 1.05)

function CameraRig({ phase }: { phase: Phase }) {
  const { camera } = useThree()
  const look = useMemo(() => DESK_LOOK.clone(), [])
  const breath = useRef(0)
  const desired = useMemo(() => new THREE.Vector3(), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, delta) => {
    breath.current += delta

    if (phase === 'desk') {
      const sway = Math.sin(breath.current * 0.45) * 0.006
      const bob = Math.sin(breath.current * 0.65) * 0.004
      const drift = Math.sin(breath.current * 0.22) * 0.008
      camera.position.x = THREE.MathUtils.damp(camera.position.x, DESK_CAM.x + sway, 1.8, delta)
      camera.position.y = THREE.MathUtils.damp(camera.position.y, DESK_CAM.y + bob, 1.8, delta)
      camera.position.z = THREE.MathUtils.damp(camera.position.z, DESK_CAM.z, 1.8, delta)
      look.set(DESK_LOOK.x + drift, DESK_LOOK.y + bob * 0.5, DESK_LOOK.z)
      camera.lookAt(look)
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.fov = THREE.MathUtils.damp(camera.fov, 52, 3, delta)
        camera.updateProjectionMatrix()
      }
      return
    }

    desired.copy(TV_CAM)
    lookTarget.copy(TV_LOOK)
    camera.position.lerp(desired, 1 - Math.exp(-2.2 * delta))
    look.lerp(lookTarget, 1 - Math.exp(-2.2 * delta))
    camera.lookAt(look)

    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = THREE.MathUtils.damp(camera.fov, 36, 3.5, delta)
      camera.updateProjectionMatrix()
    }
  })

  return null
}

function SceneContents({ phase, timeOfDay, audioLevel, onUseComputer }: SceneProps) {
  const { gl } = useThree()
  const dprCap = useRef(QUALITY.dpr[1])
  const night = timeOfDay === 'night'
  const afternoon = timeOfDay === 'afternoon'
  const fogColor = night ? '#12101c' : afternoon ? '#2a1c28' : '#2a2218'
  const bgColor = night ? '#0c0c14' : afternoon ? '#18101a' : '#1c1814'

  return (
    <>
      <PerformanceMonitor
        onDecline={() => {
          dprCap.current = Math.max(1, dprCap.current - 0.25)
          gl.setPixelRatio(Math.min(window.devicePixelRatio, dprCap.current))
        }}
        onIncline={() => {
          dprCap.current = Math.min(QUALITY.dpr[1], dprCap.current + 0.15)
          gl.setPixelRatio(Math.min(window.devicePixelRatio, dprCap.current))
        }}
      />

      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[fogColor, night ? 4.2 : afternoon ? 5 : 5.8, night ? 10 : 12]} />

      <LivingSun castShadow={QUALITY.shadows} shadowMap={QUALITY.shadowMap} timeOfDay={timeOfDay} />
      {phase === 'computer' && (
        <pointLight position={[0, 1.15, 0.45]} intensity={0.2} color="#6a9fd4" distance={2.2} decay={2} />
      )}

      <Room timeOfDay={timeOfDay} />
      <DustMotes timeOfDay={timeOfDay} />

      <ComputerHutch audioLevel={audioLevel}>
        <CrtTv phase={phase} onUseComputer={onUseComputer} />
      </ComputerHutch>

      {phase === 'desk' && <UserHands phase="desk" />}

      {QUALITY.contactShadows && (
        <ContactShadows
          position={[0, 0.01, 0.2]}
          opacity={night ? 0.28 : afternoon ? 0.35 : 0.42}
          scale={8}
          blur={2.2}
          far={3.5}
          frames={1}
          resolution={256}
        />
      )}

      <CameraRig phase={phase} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableRotate={phase === 'desk'}
        minPolarAngle={1.15}
        maxPolarAngle={1.55}
        minAzimuthAngle={-0.45}
        maxAzimuthAngle={0.35}
        target={[DESK_LOOK.x, DESK_LOOK.y, DESK_LOOK.z]}
        enabled={phase === 'desk'}
      />
    </>
  )
}

export function DeskScene(props: SceneProps) {
  return (
    <Canvas
      shadows={QUALITY.shadows}
      dpr={QUALITY.dpr}
      camera={{ position: [0.05, 1.22, 1.45], fov: 52, near: 0.08, far: 28 }}
      gl={{
        antialias: QUALITY.antialias,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      performance={{ min: 0.5 }}
    >
      <Suspense fallback={null}>
        <SceneContents {...props} />
      </Suspense>
    </Canvas>
  )
}
