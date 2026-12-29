import * as Phaser from 'phaser'
import { Player } from '../entities/Player'
import { PLAYER_START, ROCKS, WALL_THICKNESS, WORLD_HEIGHT, WORLD_WIDTH } from '../world'

const GROUND_COLOR = 0x2d3a3a
const PEBBLE_COLOR = 0x3f4f4e
const WALL_COLOR = 0x4a5568
const ROCK_COLOR = 0x6b705c

const PEBBLE_COUNT = 700
const CAMERA_SMOOTHING = 0.1 // 1 = no delay, lower = slower to catch up

export class MainScene extends Phaser.Scene {
  private player!: Player

  constructor() {
    super('MainScene')
  }

  create() {
    this.physics.world.setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
    this.createGround()

    const obstacles = this.physics.add.staticGroup([
      ...this.createWalls(),
      ...ROCKS.map((rock) =>
        this.add.rectangle(rock.x, rock.y, rock.width, rock.height, ROCK_COLOR),
      ),
    ])

    this.player = new Player(this, PLAYER_START.x, PLAYER_START.y)
    this.physics.add.collider(this.player, obstacles)

    this.cameras.main
      .setBounds(0, 0, WORLD_WIDTH, WORLD_HEIGHT)
      .startFollow(this.player, true, CAMERA_SMOOTHING, CAMERA_SMOOTHING)
  }

  update() {
    this.player.update()
  }

  private createGround() {
    const ground = this.add.graphics()
    ground.fillStyle(GROUND_COLOR).fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

    // A fixed seed puts the pebbles in the same places every time.
    const random = new Phaser.Math.RandomDataGenerator(['pebbles'])
    ground.fillStyle(PEBBLE_COLOR)
    for (let i = 0; i < PEBBLE_COUNT; i++) {
      const size = random.between(4, 9)
      ground.fillRect(random.between(0, WORLD_WIDTH), random.between(0, WORLD_HEIGHT), size, size)
    }
  }

  private createWalls() {
    const half = WALL_THICKNESS / 2
    const centerX = WORLD_WIDTH / 2
    const centerY = WORLD_HEIGHT / 2
    return [
      this.add.rectangle(centerX, half, WORLD_WIDTH, WALL_THICKNESS, WALL_COLOR),
      this.add.rectangle(centerX, WORLD_HEIGHT - half, WORLD_WIDTH, WALL_THICKNESS, WALL_COLOR),
      this.add.rectangle(half, centerY, WALL_THICKNESS, WORLD_HEIGHT, WALL_COLOR),
      this.add.rectangle(WORLD_WIDTH - half, centerY, WALL_THICKNESS, WORLD_HEIGHT, WALL_COLOR),
    ]
  }
}
