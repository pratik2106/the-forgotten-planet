import { PLAYER_START, ROCKS, WALL_THICKNESS, WORLD_HEIGHT, WORLD_WIDTH } from './map'

// The map is laid out in pixels. In 3D, x stays x and the map's y becomes z.
const PIXELS_PER_METER = 40

export const WORLD_SIZE = {
  x: WORLD_WIDTH / PIXELS_PER_METER,
  z: WORLD_HEIGHT / PIXELS_PER_METER,
}

export const START = {
  x: (PLAYER_START.x - WORLD_WIDTH / 2) / PIXELS_PER_METER,
  z: (PLAYER_START.y - WORLD_HEIGHT / 2) / PIXELS_PER_METER,
}

const WALL_HEIGHT = 3
const ROCK_HEIGHTS = [1.2, 2.6, 1.8, 3.6, 0.9, 2.2, 4.4]

const PLAYER_HALF_WIDTH = 0.35
const CAMERA_CLEARANCE = 0.25 // must be smaller than PLAYER_HALF_WIDTH

export interface Obstacle {
  kind: 'rock' | 'wall'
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

function fromMap(
  kind: Obstacle['kind'],
  height: number,
  rect: { x: number; y: number; width: number; height: number },
): Obstacle {
  const centerX = (rect.x - WORLD_WIDTH / 2) / PIXELS_PER_METER
  const centerZ = (rect.y - WORLD_HEIGHT / 2) / PIXELS_PER_METER
  const halfX = rect.width / 2 / PIXELS_PER_METER
  const halfZ = rect.height / 2 / PIXELS_PER_METER
  return {
    kind,
    height,
    minX: centerX - halfX,
    maxX: centerX + halfX,
    minZ: centerZ - halfZ,
    maxZ: centerZ + halfZ,
  }
}

const half = WALL_THICKNESS / 2

export const OBSTACLES: Obstacle[] = [
  { x: WORLD_WIDTH / 2, y: half, width: WORLD_WIDTH, height: WALL_THICKNESS },
  { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT - half, width: WORLD_WIDTH, height: WALL_THICKNESS },
  { x: half, y: WORLD_HEIGHT / 2, width: WALL_THICKNESS, height: WORLD_HEIGHT },
  { x: WORLD_WIDTH - half, y: WORLD_HEIGHT / 2, width: WALL_THICKNESS, height: WORLD_HEIGHT },
]
  .map((wall) => fromMap('wall', WALL_HEIGHT, wall))
  .concat(
    ROCKS.map((rock, i) => fromMap('rock', ROCK_HEIGHTS[i % ROCK_HEIGHTS.length], rock)),
  )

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
