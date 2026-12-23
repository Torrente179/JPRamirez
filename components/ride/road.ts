/**
 * The road as plain numbers. `u` is metres travelled, `s` is metres to the
 * right of the centre line. World space is x to the right, y up, and the ride
 * goes towards -z, so a point on the road is (roadX(u) + s, roadY(u), -u).
 */

/** Length of the ride, and how much road is drawn after it ends. */
export const RIDE = 1500;
export const BEYOND = 620;

/** The rider's lane and eye height. */
export const LANE = 1.75;
export const EYE = 1.55;

/** Half of the road's width, up to the outer edge of the shoulder. */
export const HALF = 4.7;

/** Street lamps; `from` keeps them out of the way of the Málaga sign. */
export const LAMPS = { from: 1308, every: 30, side: 6.1, height: 6.6 };

export const roadX = (u: number) => 40 * Math.sin(u / 158) + 13 * Math.sin(u / 63 + 1.2);
export const roadY = (u: number) => 19 + 4.5 * Math.sin(u / 210 + 0.6) - 7 * smooth(1150, 1600, u);
/** heading in radians, positive to the right */
export const heading = (u: number) => Math.atan((roadX(u + 1) - roadX(u - 1)) / 2);
/** how much the bike leans into the bend, in radians */
export const lean = (u: number) => (heading(u + 14) - heading(u - 6)) * 1.55;

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export function smooth(from: number, to: number, x: number) {
  const t = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Small repeatable random numbers, so the coast looks the same on every visit. */
export function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (x: number, y: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
};
/** value noise, 0 to 1 */
export function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy) + (hash(ix + 1, iy) - hash(ix, iy)) * ux;
  const b = hash(ix, iy + 1) + (hash(ix + 1, iy + 1) - hash(ix, iy + 1)) * ux;
  return a + (b - a) * uy;
}
/** sharp crests, 0 to 1 */
export function ridges(x: number, y: number) {
  let sum = 0;
  let size = 0.55;
  for (let i = 0; i < 4; i++) {
    sum += (1 - Math.abs(noise(x, y) * 2 - 1)) * size;
    x = x * 2.03 + 11.3;
    y = y * 2.03 + 4.7;
    size *= 0.48;
  }
  return sum;
}

/**
 * Height of the ground beside the road. Mountains on the right, the sea on the
 * left. `signs` are the places where the bank is cut back so a sign can stand.
 */
export function groundY(u: number, s: number, signs: number[] = []) {
  const road = roadY(u);
  if (s >= 0) {
    const cut = signs.reduce((most, at) => Math.max(most, smooth(-62, -26, u - at) * (1 - smooth(6, 34, u - at))), 0);
    const d = Math.max(0, s - HALF - cut * 8.5);
    const open = 1 - 0.93 * smooth(RIDE - 40, RIDE + 330, u); // the hills step back to show the city
    const bank = smooth(0.8, 9, d) * (3.2 + 5.5 * noise(u / 23, s / 19));
    const hill = Math.pow(d / 58, 1.2) * 27 * (0.35 + 1.15 * ridges(u / 230 + 3, s / 190));
    const rough = smooth(1, 7, d) * (noise(u / 5.5, s / 4.2) - 0.5) * 2.2;
    return road - 0.05 + (bank + hill) * open + rough;
  }
  const d = -s - HALF;
  const verge = 2.6 + 5 * noise(u / 31, 9);
  const drop = smooth(verge, verge + 24, d);
  return road - 0.05 + smooth(0.6, 3, d) * (noise(u / 4, s / 3) - 0.35) * 0.8 - drop * (road + 9) + smooth(verge, verge + 8, d) * (noise(u / 8, s / 6) - 0.5) * 7;
}
