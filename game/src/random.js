// A small seeded random number generator (mulberry32). The game never calls
// Math.random: a seed fully decides rival pace wobble and coin shine, so a
// staged screenshot (?shot=play&seed=1) is the same frame every time.

export function makeRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Random float in [min, max) from a makeRandom stream. */
export function range(next, min, max) {
  return min + next() * (max - min);
}
