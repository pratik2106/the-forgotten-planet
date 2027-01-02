import { type ReactNode, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { useGameState } from './gameState'
import { type ResourceKind, RESOURCES } from './map'

const GLINT_SPEED = 2.5
const GLINT_COLORS: Record<ResourceKind, string> = {
  scrap: '#fff3d6',
  crystal: '#8fdcff',
  component: '#8dffd2',
}

function Glint({ color, offset }: { color: string; offset: number }) {
  const meshRef = useRef<Mesh>(null)

  useFrame((_, delta) => {
    const mesh = meshRef.current
    if (!mesh) return
    // Turning drives the twinkle: it is brightest at one point in each turn.
    mesh.rotation.y += delta * GLINT_SPEED
    mesh.scale.setScalar(0.35 + 0.65 * Math.sin(mesh.rotation.y / 2) ** 4)
  })

  return (
    <mesh ref={meshRef} position={[0, 0.9, 0]} rotation={[0, offset, 0]}>
      <octahedronGeometry args={[0.13]} />
      <meshBasicMaterial color={color} fog={false} />
    </mesh>
  )
}

function Scrap() {
  return (
    <>
      <mesh position={[0, 0.14, 0]} rotation={[0.35, 0.4, 0.15]} castShadow>
        <boxGeometry args={[0.75, 0.06, 0.5]} />
        <meshStandardMaterial color="#c3cad1" metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[0.15, 0.22, 0.1]} rotation={[0.2, -0.5, 0.9]} castShadow>
        <boxGeometry args={[0.5, 0.07, 0.16]} />
        <meshStandardMaterial color="#e07a3f" roughness={0.6} />
      </mesh>
    </>
  )
}

const CRYSTAL_SPIKES = [
  { position: [0, 0.32, 0], rotation: [0, 0, 0.08], size: 0.4 },
  { position: [0.18, 0.2, 0.06], rotation: [0.15, 0, -0.5], size: 0.27 },
  { position: [-0.17, 0.18, 0.08], rotation: [0.25, 0, 0.55], size: 0.24 },
  { position: [0.02, 0.17, -0.17], rotation: [-0.55, 0, 0], size: 0.22 },
] as const

function Crystal() {
  return CRYSTAL_SPIKES.map(({ position, rotation, size }, i) => (
    <mesh key={i} position={position} rotation={rotation} scale={[size * 0.35, size, size * 0.35]} castShadow>
      <octahedronGeometry />
      <meshStandardMaterial
        color="#3aa8e8"
        emissive="#2f9be6"
        emissiveIntensity={0.9}
        roughness={0.2}
        flatShading
      />
    </mesh>
  ))
}

function Component() {
  return (
    <group rotation={[0.3, 0.5, 0]}>
      <mesh position={[0, 0.16, 0]} castShadow>
        <boxGeometry args={[0.55, 0.05, 0.4]} />
        <meshStandardMaterial color="#1f7a5c" emissive="#1f7a5c" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.08, 0.22, 0]} castShadow>
        <boxGeometry args={[0.18, 0.08, 0.18]} />
        <meshStandardMaterial color="#1b2432" />
      </mesh>
      {/* Antenna */}
      <mesh position={[-0.18, 0.42, -0.1]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.5, 8]} />
        <meshStandardMaterial color="#c3cad1" />
      </mesh>
      <mesh position={[-0.18, 0.68, -0.1]}>
        <sphereGeometry args={[0.04, 12, 8]} />
        <meshStandardMaterial color="#e07a3f" />
      </mesh>
    </group>
  )
}

const SHAPES: Record<ResourceKind, () => ReactNode> = {
  scrap: Scrap,
  crystal: Crystal,
  component: Component,
}

export function Resources() {
  const { collected } = useGameState()

  return RESOURCES.filter(({ id }) => !collected.includes(id)).map(({ id, kind, x, z }) => {
    const Shape = SHAPES[kind]
    return (
      <group key={id} position={[x, 0, z]}>
        <Shape />
        <Glint color={GLINT_COLORS[kind]} offset={x + z} />
      </group>
    )
  })
}
