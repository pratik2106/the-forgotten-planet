import { BEACON, ROCKS, SHIP, SHIP_PARTS, WALL, WORLD_SIZE } from './map'

const PLAYER_HALF_WIDTH = 0.35
const CAMERA_CLEARANCE = 0.25 // must be smaller than PLAYER_HALF_WIDTH

export interface Obstacle {
  kind: 'rock' | 'wall' | 'ship' | 'beacon'
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  height: number
}

export interface Point {
  x: number
  y: number
  z: number
}

interface Block {
  x: number
  z: number
  width: number
  depth: number
  height: number
}

function toObstacle(kind: Obstacle['kind'], block: Block): Obstacle {
  return {
    kind,
    height: block.height,
    minX: block.x - block.width / 2,
    maxX: block.x + block.width / 2,
    minZ: block.z - block.depth / 2,
    maxZ: block.z + block.depth / 2,
  }
}

const { thickness, height } = WALL
const wallX = (WORLD_SIZE.x - thickness) / 2
const wallZ = (WORLD_SIZE.z - thickness) / 2

const WALLS: Block[] = [
  { x: 0, z: -wallZ, width: WORLD_SIZE.x, depth: thickness, height },
  { x: 0, z: wallZ, width: WORLD_SIZE.x, depth: thickness, height },
  { x: -wallX, z: 0, width: thickness, depth: WORLD_SIZE.z, height },
  { x: wallX, z: 0, width: thickness, depth: WORLD_SIZE.z, height },
]

export const OBSTACLES: Obstacle[] = [
  ...WALLS.map((wall) => toObstacle('wall', wall)),
  ...ROCKS.map((rock) => toObstacle('rock', rock)),
  ...SHIP_PARTS.map((part) =>
    toObstacle('ship', { ...part, x: SHIP.x + part.x, z: SHIP.z + part.z }),
  ),
  toObstacle('beacon', BEACON),
]

function findOverlap(x: number, z: number) {
  const r = PLAYER_HALF_WIDTH
  return OBSTACLES.find(
    (o) => x + r > o.minX && x - r < o.maxX && z + r > o.minZ && z - r < o.maxZ,
  )
}

/** Moves a position on the ground, stopping at obstacles and sliding along them. */
export function moveWithCollisions(position: { x: number; z: number }, dx: number, dz: number) {
  // A tiny gap avoids rounding errors that would count touching as overlapping.
  const reach = PLAYER_HALF_WIDTH + 0.001

  let x = position.x + dx
  const hitX = findOverlap(x, position.z)
  if (hitX) x = dx > 0 ? hitX.minX - reach : hitX.maxX + reach

  let z = position.z + dz
  const hitZ = findOverlap(x, z)
  if (hitZ) z = dz > 0 ? hitZ.minZ - reach : hitZ.maxZ + reach

  position.x = x
  position.z = z
}

/** How far the camera can sit from `origin` along `direction` before an obstacle. */
export function clearDistance(origin: Point, direction: Point, maxDistance: number): number {
  const c = CAMERA_CLEARANCE
  let nearest = maxDistance

  for (const o of OBSTACLES) {
    let enter = 0
    let exit = nearest
    const slabs = [
      [origin.x, direction.x, o.minX - c, o.maxX + c],
      [origin.y, direction.y, -1, o.height + c],
      [origin.z, direction.z, o.minZ - c, o.maxZ + c],
    ]
    for (const [start, step, min, max] of slabs) {
      if (Math.abs(step) < 1e-9) {
        if (start < min || start > max) exit = -1
        continue
      }
      const a = (min - start) / step
      const b = (max - start) / step
      enter = Math.max(enter, Math.min(a, b))
      exit = Math.min(exit, Math.max(a, b))
    }
    if (enter < exit) nearest = enter
  }

  return nearest
}
