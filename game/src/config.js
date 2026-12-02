// Neon Rush GP - shared constants: the view, the circuit, the car and the palette.
// Everything the other modules agree on lives here so the track drawn by the
// renderer is the same track the physics measures and the screenshots stage.

export const VIEW = { width: 960, height: 720 };

/** Laps in a full race. The finish line ends lap RACE_LAPS at the line. */
export const RACE_LAPS = 3;

/**
 * The circuit as control points for a closed Catmull-Rom loop, driven
 * clockwise: right along the top straight, down the east side, back along
 * the bottom and up the west side to the start/finish line on the top
 * straight. samples is how many centreline points the loop is baked into.
 */
export const TRACK = {
  control: [
    [250, 180], [430, 108], [640, 118], [792, 208], [812, 362], [700, 472],
    [722, 598], [520, 642], [330, 612], [168, 522], [148, 352], [168, 238],
  ],
  samples: 260,
  halfWidth: 46,
};

/** Player car handling, in pixels and seconds. maxSpeed is px/s on the road. */
export const CAR = {
  length: 34,
  width: 18,
  maxSpeed: 335,
  reverseMax: 55,
  accel: 215,
  brake: 330,
  turnRate: 3.45,
  drag: 0.5,
  offroadMax: 95,
};

/** Display conversion: px/s to the km/h the speedometer shows. */
export const KMH = 0.62;

export const PALETTE = {
  sky: '#070a1a',
  grass: '#0b2e24',
  grassDark: '#082219',
  road: '#272c47',
  roadEdge: '#e8f6ff',
  kerbA: '#ff3b5c',
  kerbB: '#f5f7ff',
  centreDash: '#8fd8ff',
  startLine: '#f5f7ff',
  player: '#19d3ff',
  playerTrim: '#0a5d78',
  rivals: ['#ff3b8d', '#ffb02e', '#8dff3b'],
  rivalTrim: '#3a1030',
  coin: '#ffd94d',
  text: '#eaf6ff',
  dim: '#8fa8c8',
  accent: '#19d3ff',
  danger: '#ff3b5c',
  panel: 'rgba(8, 12, 30, 0.82)',
};
