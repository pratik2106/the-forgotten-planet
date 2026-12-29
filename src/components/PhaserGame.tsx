import { useEffect, useRef } from 'react'
import { createGame } from '../game/config'

export function PhaserGame() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    // Phaser destroys a game on its next frame, not immediately. Waiting one
    // tick lets StrictMode's extra mount cancel before a second game exists.
    let game: ReturnType<typeof createGame> | undefined
    const startTimer = setTimeout(() => {
      game = createGame(container)
    }, 0)

    // Phaser 3.90 can keep the old size after an orientation change, so
    // re-measure and refresh whenever the container changes size.
    const resizeObserver = new ResizeObserver(() => {
      if (!game?.isBooted) return
      game.scale.getParentBounds()
      game.scale.refresh()
    })
    resizeObserver.observe(container)

    return () => {
      clearTimeout(startTimer)
      resizeObserver.disconnect()
      game?.destroy(true)
    }
  }, [])

  return <div ref={containerRef} className="game-container" />
}
