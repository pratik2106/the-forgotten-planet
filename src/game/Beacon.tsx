import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh, MeshBasicMaterial, PointLight } from 'three'
import { useGameState } from './gameState'
import { BEACON } from './map'

const METAL_COLOR = '#aeb6bd'
const DARK_COLOR = '#2b2f36'
const STRIPE_COLOR = '#e07a3f'
const SIGNAL_COLOR = '#7fd4ff'

const MAST_HEIGHT = 2.1
const BROKEN_LEAN = -0.17 // radians
const BEAM_HEIGHT = 90 // meters

const READY_LIGHT = 3
const ACTIVE_LIGHT = 40

/** The shapes must stay inside BEACON in map.ts, which makes them solid. */
export function Beacon() {
  const { beacon } = useGameState()
  const lightRef = useRef<PointLight>(null)
  const beamRef = useRef<Mesh>(null)
  const time = useRef(0)

  const damaged = beacon === 'damaged'
  const active = beacon === 'active'

  useFrame((_, delta) => {
    time.current += delta
    const pulse = 0.7 + 0.3 * Math.sin(time.current * 3)

    // The light is always present, only dimmed to zero, like the helmet lamp.
    if (lightRef.current) {
      lightRef.current.intensity = active ? ACTIVE_LIGHT * pulse : damaged ? 0 : READY_LIGHT
    }
    if (beamRef.current) {
      const material = beamRef.current.material as MeshBasicMaterial
      material.opacity = 0.55 * pulse
    }
  })

  return (
    <group position={[BEACON.x, 0, BEACON.z]}>
      {/* Base with a control panel facing the player's starting point */}
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[1, 0.7, 1]} />
        <meshStandardMaterial color={METAL_COLOR} />
      </mesh>
      <mesh position={[0, 0.73, 0]} castShadow>
        <boxGeometry args={[1.1, 0.08, 1.1]} />
        <meshStandardMaterial color={STRIPE_COLOR} />
      </mesh>
      <mesh position={[0, 0.36, 0.505]}>
        <planeGeometry args={[0.6, 0.45]} />
        <meshStandardMaterial color={DARK_COLOR} />
      </mesh>
      {damaged ? (
        // The open panel cover, hanging from one corner
        <mesh position={[0.3, 0.25, 0.55]} rotation={[0, 0, -0.5]} castShadow>
          <boxGeometry args={[0.5, 0.42, 0.03]} />
          <meshStandardMaterial color={METAL_COLOR} />
        </mesh>
      ) : (
        <mesh position={[0, 0.36, 0.515]}>
          <planeGeometry args={[0.45, 0.08]} />
          <meshBasicMaterial color={SIGNAL_COLOR} />
        </mesh>
      )}

      <group position={[0, 0.75, 0]} rotation={[0, 0, damaged ? BROKEN_LEAN : 0]}>
        <mesh position={[0, MAST_HEIGHT / 2, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.09, MAST_HEIGHT, 12]} />
          <meshStandardMaterial color={METAL_COLOR} />
        </mesh>
        {[1.2, 1.5].map((y) => (
          <mesh key={y} position={[0, y, 0]} castShadow>
            <boxGeometry args={[0.55, 0.05, 0.05]} />
            <meshStandardMaterial color={STRIPE_COLOR} />
          </mesh>
        ))}
        <mesh position={[0, MAST_HEIGHT + 0.1, 0]}>
          <sphereGeometry args={[0.15, 20, 14]} />
          {damaged ? (
            <meshStandardMaterial color={DARK_COLOR} />
          ) : (
            <meshBasicMaterial color={SIGNAL_COLOR} fog={false} />
          )}
        </mesh>
        <pointLight
          ref={lightRef}
          position={[0, MAST_HEIGHT + 0.1, 0]}
          color={SIGNAL_COLOR}
          intensity={0}
          distance={25}
        />
      </group>

      {/* Not affected by fog, so it can be seen from anywhere */}
      <mesh ref={beamRef} visible={active} position={[0, 2.95 + BEAM_HEIGHT / 2, 0]}>
        <cylinderGeometry args={[0.35, 0.08, BEAM_HEIGHT, 16, 1, true]} />
        <meshBasicMaterial color={SIGNAL_COLOR} transparent opacity={0} depthWrite={false} fog={false} />
      </mesh>
    </group>
  )
}
