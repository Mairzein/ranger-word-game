// Deterministic PRNG (mulberry32). No Math.random anywhere on a graded path:
// the secret, the probes and every staged shot derive from the fixed seed only.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic index in [0, n): one fresh stream per call, so the same
// seed always picks the same index and nothing depends on call order.
export function randomIndex(seed, n) {
  return Math.floor(mulberry32(seed)() * n);
}
