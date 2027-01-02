import { countResources, useGameState } from './gameState'
import { type ResourceKind, RESOURCES } from './map'

const NAMES: Record<ResourceKind, string> = {
  scrap: 'Scrap metal',
  circuit: 'Circuit parts',
}
const PICKUP_NAMES: Record<ResourceKind, string> = {
  scrap: 'scrap metal',
  circuit: 'circuit part',
}
const KINDS: ResourceKind[] = ['scrap', 'circuit']

export function Hud({ showControls }: { showControls: boolean }) {
  const { message, collected, nearbyId, day, phase } = useGameState()
  const nearby = RESOURCES.find((resource) => resource.id === nearbyId)

  return (
    <div className="hud">
      <p className="hud-clock">{`Day ${day} · ${phase}`}</p>
      <ul className="hud-counts">
        {KINDS.map((kind) => {
          const { found, total } = countResources(kind, collected)
          return (
            <li key={kind}>
              {NAMES[kind]} <strong>{`${found} / ${total}`}</strong>
            </li>
          )
        })}
      </ul>

      <div className="hud-bottom">
        {message !== null && (
          <div className="hud-message" role="status">
            <p className="hud-speaker">Ship computer</p>
            <p>{message}</p>
            <p className="hud-key-hint">
              <kbd>E</kbd> Continue
            </p>
          </div>
        )}
        {message === null && nearby && (
          <p className="hud-prompt">
            <kbd>E</kbd> Pick up {PICKUP_NAMES[nearby.kind]}
          </p>
        )}
        {showControls && (
          <p className="hud-controls">Click or drag to look around · WASD or arrow keys to move · F for lamp</p>
        )}
      </div>
    </div>
  )
}
