import { Color, MathUtils } from 'three'

const DAY_LENGTH = 600 // real seconds for a full 24-hour day
const HOURS_PER_SECOND = 24 / DAY_LENGTH
const START_HOUR = 7

// Sunrise and sunset each last 2.4 hours (1 minute). The sun crosses the
// horizon halfway through them.
const SUNRISE_START = 2.4
const SUN_UP = 3.6
const SUN_DOWN = 20.4

export type Phase = 'Sunrise' | 'Morning' | 'Midday' | 'Afternoon' | 'Sunset' | 'Night'

const PHASES: { from: number; phase: Phase }[] = [
  { from: 0, phase: 'Night' },
  { from: SUNRISE_START, phase: 'Sunrise' },
  { from: 4.8, phase: 'Morning' },
  { from: 10, phase: 'Midday' },
  { from: 14, phase: 'Afternoon' },
  { from: 19.2, phase: 'Sunset' },
  { from: 21.6, phase: 'Night' },
]

/** Hours since midnight before Day 1. Keeps counting up past 24. */
let totalHours = readStartHour()

// For testing: adding ?hour=22 to the address starts the game at that hour.
function readStartHour() {
  const text = new URLSearchParams(window.location.search).get('hour')
  const hour = text ? Number(text) : START_HOUR
  if (!(hour >= 0 && hour < 24)) return START_HOUR
  // The hours before sunrise belong to the night of the day before.
  return hour < SUNRISE_START ? hour + 24 : hour
}

export function advanceTime(seconds: number) {
  totalHours += seconds * HOURS_PER_SECOND
}

export const getTotalHours = () => totalHours

/** A new day starts at sunrise, so a night keeps its number past midnight. */
export const getDay = (total: number) => Math.floor((total - SUNRISE_START) / 24) + 1

export function getPhase(total: number): Phase {
  const hour = total % 24
  return PHASES.findLast(({ from }) => hour >= from)?.phase ?? 'Night'
}

/** 0 in daylight, 1 at night, changing smoothly through sunrise and sunset. */
export function getDarkness(total: number): number {
  const hour = total % 24
  return hour < 12
    ? 1 - MathUtils.smoothstep(hour, SUNRISE_START, 4.4)
    : MathUtils.smoothstep(hour, 19.6, 21.6)
}

export const isDark = (total: number) => getDarkness(total) > 0.4

/**
 * The sun's angle in radians: 0 when it rises in the east, PI when it sets in
 * the west. The moon is always on the opposite side.
 */
export function getSunAngle(total: number): number {
  const sinceSunrise = MathUtils.euclideanModulo(total - SUN_UP, 24)
  const dayHours = SUN_DOWN - SUN_UP
  return sinceSunrise < dayHours
    ? (sinceSunrise / dayHours) * Math.PI
    : Math.PI + ((sinceSunrise - dayHours) / (24 - dayHours)) * Math.PI
}

interface SkyColors {
  hour: number
  sky: Color
  ambient: Color
  ambientIntensity: number
  fogNear: number
  fogFar: number
}

const NIGHT = {
  sky: new Color('#0d1430'),
  ambient: new Color('#7f97dd'),
  ambientIntensity: 0.7,
  fogNear: 8,
  fogFar: 55,
}
const DAY = { ambient: new Color('#ffe0cb'), fogNear: 10, fogFar: 60 }

const KEYFRAMES: SkyColors[] = [
  { hour: 0, ...NIGHT },
  { hour: 2.6, ...NIGHT },
  { ...DAY, hour: 3.8, sky: new Color('#8a5566'), ambient: new Color('#d3a6b2'), ambientIntensity: 1.2 },
  { ...DAY, hour: 5, sky: new Color('#d99a7c'), ambientIntensity: 1.2 },
  { ...DAY, hour: 9, sky: new Color('#d6a88a'), ambientIntensity: 1.25 },
  { ...DAY, hour: 15, sky: new Color('#d6a88a'), ambientIntensity: 1.25 },
  { ...DAY, hour: 19, sky: new Color('#cf8a68'), ambientIntensity: 1.25 },
  { ...DAY, hour: 20.2, sky: new Color('#a34a3c'), ambient: new Color('#e09a90'), ambientIntensity: 1.3 },
  { hour: 21.6, ...NIGHT },
  { hour: 24, ...NIGHT },
]

const current: SkyColors = { ...NIGHT, hour: 0, sky: new Color(), ambient: new Color() }

/** Blends the colors for this moment. The result is reused by the next call. */
export function getSkyColors(total: number): Readonly<SkyColors> {
  const hour = total % 24
  const next = Math.max(1, KEYFRAMES.findIndex((keyframe) => keyframe.hour > hour))
  const a = KEYFRAMES[next - 1]
  const b = KEYFRAMES[next]
  const t = (hour - a.hour) / (b.hour - a.hour)

  current.hour = hour
  current.sky.lerpColors(a.sky, b.sky, t)
  current.ambient.lerpColors(a.ambient, b.ambient, t)
  current.ambientIntensity = MathUtils.lerp(a.ambientIntensity, b.ambientIntensity, t)
  current.fogNear = MathUtils.lerp(a.fogNear, b.fogNear, t)
  current.fogFar = MathUtils.lerp(a.fogFar, b.fogFar, t)
  return current
}
