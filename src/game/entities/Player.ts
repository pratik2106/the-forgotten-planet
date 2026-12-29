import * as Phaser from 'phaser'

const SPEED = 220 // pixels per second
const RADIUS = 16
const BODY_SIZE = 28

type Direction = 'up' | 'down' | 'left' | 'right'
type DirectionKeys = Record<Direction, Phaser.Input.Keyboard.Key>

export class Player extends Phaser.GameObjects.Container {
  declare body: Phaser.Physics.Arcade.Body

  private readonly keySets: DirectionKeys[]
  private readonly direction = new Phaser.Math.Vector2()

  constructor(scene: Phaser.Scene, x: number, y: number) {
    // Placeholder art, drawn facing right (rotation 0).
    super(scene, x, y, [
      scene.add.circle(0, 0, RADIUS, 0xf2a65a),
      scene.add.circle(8, 0, 5, 0x1b2432),
    ])

    scene.add.existing(this)
    scene.physics.add.existing(this)
    this.body.setSize(BODY_SIZE, BODY_SIZE)
    this.body.setOffset(-BODY_SIZE / 2, -BODY_SIZE / 2)
    this.body.setCollideWorldBounds(true)

    const keyboard = scene.input.keyboard
    if (!keyboard) throw new Error('Keyboard input is not available')

    this.keySets = [
      keyboard.addKeys({ up: 'W', down: 'S', left: 'A', right: 'D' }) as DirectionKeys,
      keyboard.addKeys({ up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT' }) as DirectionKeys,
    ]
  }

  update() {
    const x = Number(this.isHeld('right')) - Number(this.isHeld('left'))
    const y = Number(this.isHeld('down')) - Number(this.isHeld('up'))

    // Setting the length keeps diagonal movement at the same speed.
    this.direction.set(x, y).setLength(SPEED)
    this.body.setVelocity(this.direction.x, this.direction.y)

    if (x !== 0 || y !== 0) this.setRotation(Math.atan2(y, x))
  }

  private isHeld(direction: Direction): boolean {
    return this.keySets.some((keys) => keys[direction].isDown)
  }
}
