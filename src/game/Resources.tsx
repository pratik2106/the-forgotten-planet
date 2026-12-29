import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { useGameState } from './gameState'
import { type ResourceKind, RESOURCES } from './map'

const GLINT_SPEED = 2.5
const GLINT_COLORS: Record<ResourceKind, string> = { scrap: '#fff3d6', circuit: '#8dffd2' }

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

function Circuit() {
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
    </group>
  )
}

export function Resources() {
  const { collected } = useGameState()

  return RESOURCES.filter(({ id }) => !collected.includes(id)).map(({ id, kind, x, z }) => (
    <group key={id} position={[x, 0, z]}>
      {kind === 'scrap' ? <Scrap /> : <Circuit />}
      <Glint color={GLINT_COLORS[kind]} offset={x + z} />
    </group>
  ))
}
