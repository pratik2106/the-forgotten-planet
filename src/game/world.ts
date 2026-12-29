export const WORLD_WIDTH = 3840
export const WORLD_HEIGHT = 2160
export const WALL_THICKNESS = 32

export const PLAYER_START = { x: WORLD_WIDTH / 2, y: WORLD_HEIGHT / 2 }

// x and y are the center of each rock. Leave at least 60px between rocks, and
// between rocks and walls, so the player can always walk through.
export const ROCKS = [
  // North-west
  { x: 330, y: 260, width: 220, height: 120 },
  { x: 700, y: 180, width: 120, height: 130 },
  { x: 1010, y: 330, width: 160, height: 200 },
  { x: 480, y: 540, width: 140, height: 180 },
  { x: 800, y: 640, width: 200, height: 90 },

  // North
  { x: 1480, y: 200, width: 260, height: 100 },
  { x: 1960, y: 280, width: 120, height: 160 },
  { x: 2330, y: 190, width: 200, height: 110 },
  { x: 1560, y: 620, width: 130, height: 130 },
  { x: 2240, y: 640, width: 160, height: 120 },

  // North-east
  { x: 2760, y: 330, width: 150, height: 220 },
  { x: 3160, y: 210, width: 240, height: 100 },
  { x: 3560, y: 400, width: 130, height: 190 },
  { x: 3080, y: 620, width: 200, height: 110 },

  // West
  { x: 260, y: 1010, width: 130, height: 220 },
  { x: 680, y: 1130, width: 180, height: 120 },
  { x: 1150, y: 980, width: 110, height: 240 },

  // East
  { x: 2700, y: 1040, width: 120, height: 260 },
  { x: 3180, y: 1100, width: 200, height: 140 },
  { x: 3590, y: 960, width: 120, height: 150 },

  // South-west
  { x: 380, y: 1580, width: 240, height: 110 },
  { x: 860, y: 1540, width: 130, height: 200 },
  { x: 600, y: 1900, width: 180, height: 120 },
  { x: 1160, y: 1860, width: 160, height: 160 },

  // South
  { x: 1640, y: 1500, width: 180, height: 110 },
  { x: 2180, y: 1560, width: 130, height: 170 },
  { x: 1850, y: 1900, width: 260, height: 100 },

  // South-east
  { x: 2620, y: 1780, width: 200, height: 130 },
  { x: 3060, y: 1560, width: 140, height: 190 },
  { x: 3460, y: 1800, width: 220, height: 140 },
]
