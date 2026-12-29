import { useLayoutEffect, useRef } from 'react'
import { type InstancedMesh, Object3D } from 'three'
import { OBSTACLES } from './collision'
import { WORLD_SIZE } from './map'

const PEBBLE_COUNT = 900
const COLORS = { rock: '#8a7a66', wall: '#5b5566' }

// The ship is solid too, but Ship.tsx draws it.
const BLOCKS = OBSTACLES.flatMap((o) => (o.kind === 'ship' ? [] : [{ ...o, color: COLORS[o.kind] }]))

// Always gives the same sequence, so pebbles are in the same places every time.
function createRandom(seed: number) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}

function Pebbles() {
  const meshRef = useRef<InstancedMesh>(null)

  useLayoutEffect(() => {
    const mesh = meshRef.current
    if (!mesh) return

    const random = createRandom(42)
    const pebble = new Object3D()
    for (let i = 0; i < PEBBLE_COUNT; i++) {
      pebble.position.set((random() - 0.5) * WORLD_SIZE.x, 0, (random() - 0.5) * WORLD_SIZE.z)
      pebble.rotation.set(0, random() * Math.PI, 0)
      pebble.scale.setScalar(0.05 + random() * 0.1)
      pebble.updateMatrix()
      mesh.setMatrixAt(i, pebble.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, PEBBLE_COUNT]} receiveShadow>
      <dodecahedronGeometry />
      <meshStandardMaterial color="#6f6358" flatShading />
    </instancedMesh>
  )
}

export function World() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#7d6a5a" />
      </mesh>
      <Pebbles />
      {BLOCKS.map((o, i) => (
        <mesh
          key={i}
          position={[(o.minX + o.maxX) / 2, o.height / 2, (o.minZ + o.maxZ) / 2]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[o.maxX - o.minX, o.height, o.maxZ - o.minZ]} />
          <meshStandardMaterial color={o.color} />
        </mesh>
      ))}
    </>
  )
}
