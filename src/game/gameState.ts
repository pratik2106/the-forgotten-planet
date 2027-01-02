import { useSyncExternalStore } from 'react'
import { getDay, getPhase, getTotalHours, isDark, type Phase } from './dayCycle'
import { BEACON, type ResourceKind, RESOURCES } from './map'

const PICKUP_RANGE = 1.8 // meters
const BEACON_RANGE = 2.2 // meters, from the center of the beacon

export const RESOURCE_KINDS: ResourceKind[] = ['scrap', 'crystal', 'component']
export const RESOURCE_NAMES: Record<ResourceKind, { one: string; many: string }> = {
  scrap: { one: 'metal scrap', many: 'metal scraps' },
  crystal: { one: 'energy crystal', many: 'energy crystals' },
  component: { one: 'communication component', many: 'communication components' },
}

const INTRO_MESSAGE =
  'Emergency landing complete. No response from the crew. The emergency beacon is damaged. ' +
  'Find 5 metal scraps, 3 energy crystals and 3 communication components to repair it.'
const ALL_FOUND_MESSAGE =
  'All repair parts collected. The emergency beacon can now be repaired.'
const FIRST_SUNSET_MESSAGE =
  'The sun is setting. Visibility will be low. Your helmet lamp is ready.'
const REPAIRED_MESSAGE = 'Repairs complete. The beacon is ready to activate.'
const ACTIVATED_MESSAGE = 'Distress signal sent. Listening for a reply.'

export type BeaconStage = 'damaged' | 'repaired' | 'active'

export interface GameState {
  /** Text from the ship's computer, or null when nothing is being said. */
  message: string | null
  /** Ids of the resources picked up so far. */
  collected: readonly string[]
  /** Id of the resource close enough to pick up, if any. */
  nearbyId: string | null
  beacon: BeaconStage
  /** Whether the player is close enough to use the beacon. */
  nearBeacon: boolean
  day: number
  phase: Phase
  /** Whether it is dark enough to need a lamp. */
  dark: boolean
  lampOn: boolean
  seenSunset: boolean
}

const startHours = getTotalHours()

let state: GameState = {
  message: INTRO_MESSAGE,
  collected: [],
  nearbyId: null,
  beacon: 'damaged',
  nearBeacon: false,
  day: getDay(startHours),
  phase: getPhase(startHours),
  dark: isDark(startHours),
  lampOn: isDark(startHours),
  seenSunset: false,
}
const listeners = new Set<() => void>()

function setState(changes: Partial<GameState>) {
  state = { ...state, ...changes }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getState = () => state

export function useGameState(): GameState {
  return useSyncExternalStore(subscribe, getState)
}

/** Call every frame. Only causes an update when something visible changes. */
export function updateTime(totalHours: number) {
  const day = getDay(totalHours)
  const phase = getPhase(totalHours)
  const dark = isDark(totalHours)

  if (day !== state.day || phase !== state.phase) setState({ day, phase })
  // The lamp switches itself at dusk and dawn; in between, the player decides.
  if (dark !== state.dark) setState({ dark, lampOn: dark })
  if (phase === 'Sunset' && !state.seenSunset && state.message === null) {
    setState({ seenSunset: true, message: FIRST_SUNSET_MESSAGE })
  }
}

export function toggleLamp() {
  setState({ lampOn: !state.lampOn })
}

/** Call whenever the player moves, to find what is close enough to use. */
export function updateNearby(x: number, z: number) {
  let nearbyId: string | null = null
  let closest = PICKUP_RANGE
  for (const resource of RESOURCES) {
    if (state.collected.includes(resource.id)) continue
    const distance = Math.hypot(resource.x - x, resource.z - z)
    if (distance <= closest) {
      closest = distance
      nearbyId = resource.id
    }
  }
  const nearBeacon = Math.hypot(BEACON.x - x, BEACON.z - z) <= BEACON_RANGE
  if (nearbyId !== state.nearbyId || nearBeacon !== state.nearBeacon) {
    setState({ nearbyId, nearBeacon })
  }
}

export const hasAllParts = (collected: readonly string[]) => collected.length === RESOURCES.length

/** For example "2 energy crystals, 1 communication component". */
function listMissingParts() {
  return RESOURCE_KINDS.flatMap((kind) => {
    const { found, total } = countResources(kind, state.collected)
    const missing = total - found
    const { one, many } = RESOURCE_NAMES[kind]
    return missing > 0 ? [`${missing} ${missing === 1 ? one : many}`] : []
  }).join(', ')
}

function operateBeacon() {
  if (state.beacon === 'repaired') {
    setState({ beacon: 'active', message: ACTIVATED_MESSAGE })
  } else if (state.beacon === 'damaged') {
    if (hasAllParts(state.collected)) setState({ beacon: 'repaired', message: REPAIRED_MESSAGE })
    else setState({ message: `Beacon offline. Still needed: ${listMissingParts()}.` })
  }
}

/** The E key: closes a message, or picks up an item, or uses the beacon, in that order. */
export function interact() {
  if (state.message !== null) {
    setState({ message: null })
  } else if (state.nearbyId !== null) {
    const collected = [...state.collected, state.nearbyId]
    const message = hasAllParts(collected) ? ALL_FOUND_MESSAGE : null
    setState({ collected, nearbyId: null, message })
  } else if (state.nearBeacon) {
    operateBeacon()
  }
}

export function countResources(kind: ResourceKind, collected: readonly string[]) {
  const all = RESOURCES.filter((resource) => resource.kind === kind)
  return {
    found: all.filter((resource) => collected.includes(resource.id)).length,
    total: all.length,
  }
}
