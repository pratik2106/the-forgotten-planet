import * as Phaser from 'phaser'
import { MainScene } from './scenes/MainScene'

export const GAME_WIDTH = 1280
export const GAME_HEIGHT = 720

export function createGame(parent: HTMLElement): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#1b2432',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 } },
    },
    // Howler.js will handle all sound, so Phaser's audio system stays off.
    audio: { noAudio: true },
    scene: [MainScene],
  })
}
