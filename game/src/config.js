// Gobble Dash — the numbers that tune the escape: the field, the turkey, the farmer,
// the three stages from farmyard to kitchen, and every obstacle kind. One place to tune.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const PLAYER_X = 185;
export const STEP = 1 / 60;

/** Pixels of world scrolled per metre of distance. */
export const PX_PER_METRE = 9;
/** The whole escape: farmyard, barn, kitchen, then the woods. */
export const ESCAPE_METRES = 1500;

/** The turkey's body, physics and dash. */
export const TURKEY = {
  width: 62,
  height: 58,
  gravity: 2350,
  jumpSpeed: 830,
  coyoteSeconds: 0.11,
  bufferSeconds: 0.14,
  /** Dash burst speed (added to the world speed, in px/s) and its stamina. */
  dashBoost: 260,
  dashSeconds: 0.55,
  dashCooldown: 1.1,
  slideSeconds: 0.62,
  /** Height while sliding, so low beams and high knives pass overhead. */
  slideHeight: 30,
};

/** Farmer Bram: how far behind the turkey he starts, and how fast he closes in. */
export const FARMER = {
  startGap: 300,
  /** Gap lost per second while the turkey runs cleanly at base speed. */
  chaseGain: 7,
  /** Gap lost when the turkey stumbles into an obstacle. */
  stumbleLoss: 68,
  /** Gap lost when the farmer spots the turkey leaving a haystack too soon. */
  spottedLoss: 95,
  /** Gap regained by hiding through a whole search. */
  hideReward: 150,
  /** Gap regained per corn cob eaten. */
  cornReward: 9,
  /** The most the gap can open to. */
  maxGap: 380,
  /** The farmer's walk speed while he searches a haystack (px/s). */
  searchSpeed: 95,
  /** Seconds he sniffs around one haystack before giving up. */
  searchSeconds: 2.6,
  /** Seconds of warning before an ambush farmer leaps out ahead. */
  ambushWarning: 0.9,
};

/** What one hit costs, and how long the turkey is untouchable after it. */
export const DAMAGE = { hearts: 3, invulnerableSeconds: 1.1 };

/** The three stages of the escape, each with its own look and temper. */
export const STAGES = [
  {
    name: 'THE FARMYARD',
    sub: 'Dawn on the farm — run, Tilly, run!',
    fromMetres: 0,
    toMetres: 500,
    sky: ['#ffd9a0', '#ffb46b'],
    ground: '#b97e46',
    groundTop: '#d9a05b',
    speed: 268,
    spawnEvery: [1.05, 1.55],
    kinds: ['fence', 'haybale', 'puddle', 'corn', 'haystack'],
  },
  {
    name: 'THE BARN',
    sub: 'Through the barn — mind the pitchforks!',
    fromMetres: 500,
    toMetres: 1000,
    sky: ['#e8a06a', '#c97a4e'],
    ground: '#8a5a33',
    groundTop: '#a9743f',
    speed: 318,
    spawnEvery: [0.9, 1.35],
    kinds: ['crate', 'pitchfork', 'beam', 'corn', 'haystack', 'ambush'],
  },
  {
    name: 'THE KITCHEN',
    sub: 'The kitchen! Dodge the oven and the knives!',
    fromMetres: 1000,
    toMetres: 1500,
    sky: ['#f2c14e', '#e07b39'],
    ground: '#7d4a2d',
    groundTop: '#96603a',
    speed: 372,
    spawnEvery: [0.78, 1.2],
    kinds: ['oven', 'knife', 'rollingpin', 'pot', 'corn', 'ambush'],
  },
];

/** Every obstacle kind: its size, whether it is jumped or slid under, and its points. */
export const OBSTACLES = {
  fence: { width: 34, height: 52, dodge: 'jump', points: 10 },
  haybale: { width: 58, height: 52, dodge: 'jump', points: 10 },
  puddle: { width: 74, height: 12, dodge: 'jump', points: 10 },
  crate: { width: 52, height: 56, dodge: 'jump', points: 15 },
  pitchfork: { width: 30, height: 66, dodge: 'jump', points: 15 },
  beam: { width: 88, height: 34, dodge: 'slide', top: 46, points: 15 },
  oven: { width: 92, height: 78, dodge: 'jump', points: 25, flame: true },
  knife: { width: 64, height: 18, dodge: 'slide', top: 62, points: 25, flies: true },
  rollingpin: { width: 56, height: 26, dodge: 'jump', points: 25, rolls: true },
  pot: { width: 54, height: 48, dodge: 'jump', points: 25 },
};

/** Score for a corn cob, a near miss, and clearing a stage. */
export const SCORE = { corn: 25, nearMiss: 15, stageClear: 500, metre: 1 };

/** A deterministic random stream, so a seed always replays the same run. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
