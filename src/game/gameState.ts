import { useSyncExternalStore } from 'react'
import { getDay, getPhase, getTotalHours, isDark, type Phase } from './dayCycle'
import { type ResourceKind, RESOURCES } from './map'

const PICKUP_RANGE = 1.8 // meters

const INTRO_MESSAGE =
  'Welcome to your destination! This is not your destination. ' +
  'Please collect any parts of the ship you recognize.'
const ALL_FOUND_MESSAGE =
  'Wonderful! That is every loose part I can detect, valued passenger. ' +
  'I am now only mostly broken.'
const FIRST_SUNSET_MESSAGE =
  'The sun is setting. Our brochure describes this as romantic. Our safety manual does not.'

export interface GameState {
  /** Text from the ship's computer, or null when nothing is being said. */
  message: string | null
  /** Ids of the resources picked up so far. */
  collected: readonly string[]
  /** Id of the resource close enough to pick up, if any. */
  nearbyId: string | null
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

/** Call whenever the player moves, to find the closest resource in range. */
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
  if (nearbyId !== state.nearbyId) setState({ nearbyId })
}

/** The E key: closes a message if one is open, otherwise picks up what is nearby. */
export function interact() {
  if (state.message !== null) {
    setState({ message: null })
  } else if (state.nearbyId !== null) {
    const collected = [...state.collected, state.nearbyId]
    const foundAll = collected.length === RESOURCES.length
    setState({ collected, nearbyId: null, message: foundAll ? ALL_FOUND_MESSAGE : null })
  }
}

export function countResources(kind: ResourceKind, collected: readonly string[]) {
  const all = RESOURCES.filter((resource) => resource.kind === kind)
  return {
    found: all.filter((resource) => collected.includes(resource.id)).length,
    total: all.length,
  }
}
