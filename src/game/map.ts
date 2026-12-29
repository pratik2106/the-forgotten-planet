// All sizes and positions are in meters. The center of the world is x 0, z 0;
// x increases to the east and z increases to the south.
export const WORLD_SIZE = { x: 96, z: 54 }
export const WALL = { thickness: 0.8, height: 3 }

export const PLAYER_START = { x: 0, z: 3.5 }

export const SHIP = { x: 0, z: -5 }

// Solid parts of the ship, relative to its position.
export const SHIP_PARTS = [
  { x: 0, z: 0, width: 9.4, depth: 3.2, height: 3.5 }, // body and tail
  { x: 0.6, z: 3, width: 2.4, depth: 3, height: 1.7 }, // wing
]

export type ResourceKind = 'scrap' | 'circuit'

export const RESOURCES: { id: string; kind: ResourceKind; x: number; z: number }[] = [
  // Around the ship
  { id: 'scrap-1', kind: 'scrap', x: -4, z: 1 },
  { id: 'scrap-2', kind: 'scrap', x: 5.5, z: -1.5 },
  { id: 'scrap-3', kind: 'scrap', x: 7.5, z: -6 },
  { id: 'scrap-4', kind: 'scrap', x: -8, z: -4.5 },
  { id: 'circuit-1', kind: 'circuit', x: 3.5, z: -8.5 },
  { id: 'scrap-5', kind: 'scrap', x: 11, z: 3 },
  { id: 'scrap-6', kind: 'scrap', x: -3, z: 13 },
  { id: 'circuit-2', kind: 'circuit', x: -13, z: 4 },

  // Farther out
  { id: 'scrap-7', kind: 'scrap', x: 15, z: -16 },
  { id: 'scrap-8', kind: 'scrap', x: -16, z: -12 },
  { id: 'circuit-3', kind: 'circuit', x: 12, z: 16 },
  { id: 'scrap-9', kind: 'scrap', x: 24, z: 5 },
  { id: 'scrap-10', kind: 'scrap', x: -24, z: 8 },
  { id: 'circuit-4', kind: 'circuit', x: -32, z: -10 },

  // Near the edges
  { id: 'scrap-11', kind: 'scrap', x: 36, z: -21 },
  { id: 'circuit-5', kind: 'circuit', x: 44, z: 20 },
  { id: 'scrap-12', kind: 'scrap', x: -42, z: 22 },
  { id: 'circuit-6', kind: 'circuit', x: -44, z: -23 },
]

// x and z are the center of each rock. Leave at least 1.5 between rocks, and
// between rocks and walls, so the player can always walk through.
export const ROCKS = [
  // North-west
  { x: -39.75, z: -20.5, width: 5.5, depth: 3, height: 1.2 },
  { x: -30.5, z: -22.5, width: 3, depth: 3.25, height: 2.6 },
  { x: -22.75, z: -18.75, width: 4, depth: 5, height: 1.8 },
  { x: -36, z: -13.5, width: 3.5, depth: 4.5, height: 3.6 },
  { x: -28, z: -11, width: 5, depth: 2.25, height: 0.9 },

  // North
  { x: -11, z: -22, width: 6.5, depth: 2.5, height: 2.2 },
  { x: 1, z: -20, width: 3, depth: 4, height: 4.4 },
  { x: 10.25, z: -22.25, width: 5, depth: 2.75, height: 1.2 },
  { x: -9, z: -11.5, width: 3.25, depth: 3.25, height: 2.6 },
  { x: 8, z: -11, width: 4, depth: 3, height: 1.8 },

  // North-east
  { x: 21, z: -18.75, width: 3.75, depth: 5.5, height: 3.6 },
  { x: 31, z: -21.75, width: 6, depth: 2.5, height: 0.9 },
  { x: 41, z: -17, width: 3.25, depth: 4.75, height: 2.2 },
  { x: 29, z: -11.5, width: 5, depth: 2.75, height: 4.4 },

  // West
  { x: -41.5, z: -1.75, width: 3.25, depth: 5.5, height: 1.2 },
  { x: -31, z: 1.25, width: 4.5, depth: 3, height: 2.6 },
  { x: -19.25, z: -2.5, width: 2.75, depth: 6, height: 1.8 },

  // East
  { x: 19.5, z: -1, width: 3, depth: 6.5, height: 3.6 },
  { x: 31.5, z: 0.5, width: 5, depth: 3.5, height: 0.9 },
  { x: 41.75, z: -3, width: 3, depth: 3.75, height: 2.2 },

  // South-west
  { x: -38.5, z: 12.5, width: 6, depth: 2.75, height: 4.4 },
  { x: -26.5, z: 11.5, width: 3.25, depth: 5, height: 1.2 },
  { x: -33, z: 20.5, width: 4.5, depth: 3, height: 2.6 },
  { x: -19, z: 19.5, width: 4, depth: 4, height: 1.8 },

  // South
  { x: -7, z: 10.5, width: 4.5, depth: 2.75, height: 3.6 },
  { x: 6.5, z: 12, width: 3.25, depth: 4.25, height: 0.9 },
  { x: -1.75, z: 20.5, width: 6.5, depth: 2.5, height: 2.2 },

  // South-east
  { x: 17.5, z: 17.5, width: 5, depth: 3.25, height: 4.4 },
  { x: 28.5, z: 12, width: 3.5, depth: 4.75, height: 1.2 },
  { x: 38.5, z: 18, width: 5.5, depth: 3.5, height: 2.6 },
]
