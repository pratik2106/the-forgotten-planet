/** Always gives the same sequence for a seed, so scenery never changes. */
export function createRandom(seed: number) {
  let value = seed
  return () => {
    value = (value * 16807) % 2147483647
    return value / 2147483647
  }
}
