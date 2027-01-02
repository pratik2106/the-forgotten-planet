import {
  countResources,
  type GameState,
  hasAllParts,
  RESOURCE_KINDS,
  RESOURCE_NAMES,
  useGameState,
} from './gameState'
import { RESOURCES } from './map'

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1)

function getObjective({ beacon, collected }: GameState) {
  if (beacon === 'active') return 'Wait for a reply'
  if (beacon === 'repaired') return 'Activate the beacon'
  return hasAllParts(collected) ? 'Return to the beacon and repair it' : 'Find the repair parts'
}

/** What the E key would do right now, or null when there is nothing to use. */
function getPrompt({ nearbyId, nearBeacon, beacon, collected }: GameState) {
  const nearby = RESOURCES.find((resource) => resource.id === nearbyId)
  if (nearby) return `Pick up ${RESOURCE_NAMES[nearby.kind].one}`
  if (!nearBeacon || beacon === 'active') return null
  if (beacon === 'repaired') return 'Activate beacon'
  return hasAllParts(collected) ? 'Repair beacon' : 'Check beacon'
}

export function Hud({ showControls }: { showControls: boolean }) {
  const state = useGameState()
  const { message, collected, beacon, day, phase } = state
  const prompt = getPrompt(state)

  return (
    <div className="hud">
      <p className="hud-clock">{`Day ${day} · ${phase}`}</p>
      <div className="hud-mission">
        {/* The repair uses up the parts, so the counts are only shown before it. */}
        {beacon === 'damaged' && (
          <ul>
            {RESOURCE_KINDS.map((kind) => {
              const { found, total } = countResources(kind, collected)
              return (
                <li key={kind}>
                  {capitalize(RESOURCE_NAMES[kind].many)} <strong>{`${found} / ${total}`}</strong>
                </li>
              )
            })}
          </ul>
        )}
        <p className="hud-objective">{getObjective(state)}</p>
      </div>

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
        {message === null && prompt !== null && (
          <p className="hud-prompt">
            <kbd>E</kbd> {prompt}
          </p>
        )}
        {showControls && (
          <p className="hud-controls">Click or drag to look around · WASD or arrow keys to move · F for lamp</p>
        )}
      </div>
    </div>
  )
}
