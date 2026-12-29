import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, type Group, type Sprite } from 'three'
import { SHIP } from './map'

const HULL_COLOR = '#d9d4cb'
const SCORCHED_COLOR = '#3a322e'
const STRIPE_COLOR = '#e07a3f'

const SMOKE_PUFFS = 36
const SMOKE_HEIGHT = 18 // meters, tall enough to see over every rock
const SMOKE_SPEED = 0.07 // how much of the full height a puff rises each second

/** A dot that fades out toward its edge, so overlapping puffs look soft. */
function createPuffTexture() {
  const size = 64
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  if (context) {
    const half = size / 2
    const gradient = context.createRadialGradient(half, half, 0, half, half, half)
    gradient.addColorStop(0, 'rgb(255 255 255 / 100%)')
    gradient.addColorStop(1, 'rgb(255 255 255 / 0%)')
    context.fillStyle = gradient
    context.fillRect(0, 0, size, size)
  }
  return new CanvasTexture(canvas)
}

function Smoke() {
  const [texture] = useState(createPuffTexture)
  const groupRef = useRef<Group>(null)
  const time = useRef(0)

  useFrame((_, delta) => {
    time.current += delta
    groupRef.current?.children.forEach((child, i) => {
      const puff = child as Sprite
      const rise = (i / SMOKE_PUFFS + time.current * SMOKE_SPEED) % 1
      puff.position.set(rise * rise * 4, rise * SMOKE_HEIGHT, Math.sin(i * 2.4 + rise * 3) * 0.4)
      puff.scale.setScalar(1.2 + rise * 5)
      // Fade in at the bottom and out at the top.
      puff.material.opacity = 0.7 * Math.min(1, rise * 8) * (1 - rise)
    })
  })

  // Not affected by fog, so it can guide the player back from anywhere.
  return (
    <group ref={groupRef} position={[2.8, 2, 0]}>
      {Array.from({ length: SMOKE_PUFFS }, (_, i) => (
        <sprite key={i}>
          <spriteMaterial map={texture} color="#3a3034" opacity={0} depthWrite={false} fog={false} />
        </sprite>
      ))}
    </group>
  )
}

/** The shapes must stay inside SHIP_PARTS in map.ts, which makes them solid. */
export function Ship() {
  return (
    <group position={[SHIP.x, 0, SHIP.z]}>
      {/* Scorched ground and the trail left by the crash */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.5, 1, 1]} receiveShadow>
        <circleGeometry args={[4.6, 40]} />
        <meshStandardMaterial color="#4f3f36" />
      </mesh>
      <mesh position={[11, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 3]} />
        <meshStandardMaterial color="#5e4b40" />
      </mesh>

      {/* Body, nose down and partly buried */}
      <group position={[0, 1.1, 0]} rotation={[0.06, 0, 0.07]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <capsuleGeometry args={[1.45, 6, 12, 32]} />
          <meshStandardMaterial color={HULL_COLOR} />
        </mesh>
        <mesh position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[1.47, 1.47, 0.5, 32, 1, true]} />
          <meshStandardMaterial color={STRIPE_COLOR} />
        </mesh>
        <mesh position={[2.5, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[1.47, 1.47, 1.3, 32, 1, true]} />
          <meshStandardMaterial color={SCORCHED_COLOR} />
        </mesh>
        <mesh position={[-3.6, 0.6, 0]}>
          <sphereGeometry args={[0.95, 24, 16]} />
          <meshStandardMaterial color="#1b2432" roughness={0.15} />
        </mesh>
        {[-1.8, 0.4, 1.4].map((x) => (
          <mesh key={x} position={[x, 0.55, 1.34]} rotation={[-0.39, 0, 0]} scale={[1, 1, 0.3]}>
            <sphereGeometry args={[0.26, 24, 16]} />
            <meshStandardMaterial color="#1b2432" roughness={0.15} />
          </mesh>
        ))}
        <mesh position={[3.5, 1.4, 0]} rotation={[0, 0, -0.35]} castShadow>
          <boxGeometry args={[1.1, 1.3, 0.16]} />
          <meshStandardMaterial color={STRIPE_COLOR} />
        </mesh>
      </group>

      {/* The remaining wing, bent down to the ground */}
      <mesh position={[0.6, 0.75, 2.8]} rotation={[0.36, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.1, 0.18, 3]} />
        <meshStandardMaterial color={HULL_COLOR} />
      </mesh>

      <Smoke />
    </group>
  )
}
