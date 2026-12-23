// The app's mark (pure): seven drops chasing each other round a ring, each fuller than the last,
// for the days of a cycle building up. An original shape, drawn here from numbers only, so the
// opening animation, the splash image and the app icons all share one source
// (scripts/render-brand.mjs turns it into the PNGs).
import { lightColors } from '../../theme/tokens';

/** The splash image size in app.json (`expo-splash-screen` imageWidth), so the hand-off is seamless. */
export const MARK_SIZE = 160;
export const MARK_CENTER = MARK_SIZE / 2;

const DROPS = 7;
const RADIUS = 48; // of the ring's middle line
const GAP = 2.4;
const SMALLEST = 0.34; // the first drop's length, as a share of the last one's
const PLUMPNESS = 0.73; // width for its length
const START_ANGLE = 20;
const POINTS = 36;

type Point = readonly [x: number, y: number];
export type MarkDrop = { path: string; angle: number; color: string };

const n = (value: number) => value.toFixed(2);

/** A smooth closed curve through the outline, keeping the first point (the tail) sharp. */
function smoothPath(points: Point[]): string {
  const [tail, ...rest] = points;
  if (tail === undefined) return '';
  let d = `M${n(tail[0])} ${n(tail[1])}`;
  rest.forEach((p, i) => {
    const next = rest[i + 1];
    d +=
      next === undefined
        ? `L${n(p[0])} ${n(p[1])}Z`
        : `Q${n(p[0])} ${n(p[1])} ${n((p[0] + next[0]) / 2)} ${n((p[1] + next[1]) / 2)}`;
  });
  return d;
}

/** A teardrop outline: `along` runs 1 (tail) → -1 (round end), `across` is its half width. */
function teardrop(place: (along: number, across: number) => Point): Point[] {
  return Array.from({ length: POINTS }, (_, i) => {
    const t = (2 * Math.PI * i) / POINTS;
    return place(Math.cos(t), Math.sin(t) * Math.abs(Math.sin(t / 2)) ** 1.4);
  });
}

function mixColor(from: string, to: string, share: number): string {
  const channel = (hex: string, at: number) => parseInt(hex.slice(at, at + 2), 16);
  const mixed = [1, 3, 5].map((at) => {
    const a = channel(from, at);
    return Math.round(a + (channel(to, at) - a) * share);
  });
  return `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** Soft pink to deep rose. The mark keeps its own colors in every theme. */
function dropColor(share: number): string {
  const { blush, petal, primary } = lightColors;
  const first = mixColor(blush, petal, 0.35);
  return share < 0.5 ? mixColor(first, petal, share * 2) : mixColor(petal, primary, share * 2 - 1);
}

/** The ring's drops, smallest first. Each is drawn at 12 o'clock and turned to its `angle`. */
export const MARK_DROPS: MarkDrop[] = (() => {
  const shares = Array.from({ length: DROPS }, (_, i) => i / (DROPS - 1));
  const lengths = shares.map((share) => SMALLEST + (1 - SMALLEST) * share);
  const unit = (2 * Math.PI * RADIUS - GAP * DROPS) / lengths.reduce((sum, l) => sum + l, 0);
  let travelled = 0;
  return shares.map((share, i) => {
    const length = unit * (lengths[i] ?? 0);
    const middle = travelled + length / 2;
    travelled += length + GAP;
    const outline = teardrop((along, across) => {
      const turn = (-along * length) / 2 / RADIUS;
      const r = RADIUS + (across * length * PLUMPNESS) / 2;
      return [MARK_CENTER + r * Math.sin(turn), MARK_CENTER - r * Math.cos(turn)];
    });
    return {
      path: smoothPath(outline),
      angle: START_ANGLE + (middle / RADIUS) * (180 / Math.PI),
      color: dropColor(share),
    };
  });
})();

/** The single upright drop the ring grows from, centred in the same square. */
export const CORE_DROP: { path: string; color: string } = {
  path: smoothPath(
    teardrop((along, across) => [MARK_CENTER + across * 17, MARK_CENTER - along * 21]),
  ),
  color: lightColors.primary,
};
