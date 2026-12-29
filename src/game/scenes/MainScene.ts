import * as Phaser from 'phaser'
import { Player } from '../entities/Player'

const WALL_THICKNESS = 32
const GROUND_COLOR = 0x2d3a3a
const WALL_COLOR = 0x4a5568
const ROCK_COLOR = 0x6b705c

const ROCKS = [
  { x: 320, y: 200, width: 120, height: 80 },
  { x: 940, y: 180, width: 80, height: 140 },
  { x: 420, y: 520, width: 160, height: 70 },
  { x: 900, y: 510, width: 110, height: 110 },
]

export class MainScene extends Phaser.Scene {
  private player!: Player

  constructor() {
    super('MainScene')
  }

  create() {
    const { width, height } = this.scale

    this.add.rectangle(width / 2, height / 2, width, height, GROUND_COLOR)

    const obstacles = this.physics.add.staticGroup([
      ...this.createWalls(width, height),
      ...ROCKS.map((rock) =>
        this.add.rectangle(rock.x, rock.y, rock.width, rock.height, ROCK_COLOR),
      ),
    ])

    this.player = new Player(this, width / 2, height / 2)
    this.physics.add.collider(this.player, obstacles)
  }

  update() {
    this.player.update()
  }

  private createWalls(width: number, height: number) {
    const half = WALL_THICKNESS / 2
    return [
      this.add.rectangle(width / 2, half, width, WALL_THICKNESS, WALL_COLOR),
      this.add.rectangle(width / 2, height - half, width, WALL_THICKNESS, WALL_COLOR),
      this.add.rectangle(half, height / 2, WALL_THICKNESS, height, WALL_COLOR),
      this.add.rectangle(width - half, height / 2, WALL_THICKNESS, height, WALL_COLOR),
    ]
  }
}
