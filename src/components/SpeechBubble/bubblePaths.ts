export type BubbleTailPosition =
    'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'left' | 'right' | 'none';

export interface ThoughtDot {
    cx: number;
    cy: number;
    r: number;
}

export interface Point2D {
    x: number;
    y: number;
}

export interface NormalBubbleParts {
    /** Unified closed path for main fill and drop shadow */
    fillPath: string;
    /** Open ellipse arc from tail start to tail end (or closed oval when tailPosition is 'none') */
    bodyArcPath: string;
    bodyArcLength: number;
    /** Open quadratic curve from clockwise tail root to tip (null when tailPosition is 'none') */
    tailLeg1Path: string | null;
    tailLeg1Length: number;
    /** Open quadratic curve from tip back to counter-clockwise tail root (null when tailPosition is 'none') */
    tailLeg2Path: string | null;
    tailLeg2Length: number;
    /** Exact tip point for geometric verification */
    tip: Point2D | null;
}

export interface ShoutBubbleGeometry {
    path: string;
    /** Every spike tip and adjacent concave control points for geometric invariant checks */
    spikes: Array<{
        valleyIn: Point2D;
        cIn: Point2D;
        tip: Point2D;
        cOut: Point2D;
        valleyOut: Point2D;
    }>;
}

const TAIL_ANGLES: Record<Exclude<BubbleTailPosition, 'none'>, number> = {
    'bottom-left': (128 * Math.PI) / 180,
    'bottom-right': (52 * Math.PI) / 180,
    'top-left': (-128 * Math.PI) / 180,
    'top-right': (-52 * Math.PI) / 180,
    left: Math.PI,
    right: 0,
};

/**
 * Explicit outward screen-space speaker directions (+x right, +y down) so tail hooks
 * and thought-bubble trails always sweep outward toward the speaker without sign errors.
 */
const SPEAKER_PULL: Record<Exclude<BubbleTailPosition, 'none'>, Point2D> = {
    'bottom-left': { x: -0.66, y: 0.75 },
    'bottom-right': { x: 0.66, y: 0.75 },
    'top-left': { x: -0.66, y: -0.75 },
    'top-right': { x: 0.66, y: -0.75 },
    left: { x: -0.98, y: 0.2 },
    right: { x: 0.98, y: 0.2 },
};

/**
 * Lateral curve bend direction for the graceful manga tail hook (perpendicular to speaker pull).
 * Pushing both tail edges gently toward this side yields a clean crescent sweep toward the speaker.
 */
const HOOK_BEND: Record<Exclude<BubbleTailPosition, 'none'>, Point2D> = {
    'bottom-left': { x: 0.75, y: 0.66 },
    'bottom-right': { x: -0.75, y: 0.66 },
    'top-left': { x: 0.75, y: -0.66 },
    'top-right': { x: -0.75, y: -0.66 },
    left: { x: 0.2, y: -0.98 },
    right: { x: -0.2, y: -0.98 },
};

const TWO_PI = Math.PI * 2;

const fmt = (n: number): string => Number(n.toFixed(2)).toString();

const normalizeAngle = (a: number): number => {
    const mod = a % TWO_PI;
    return mod < 0 ? mod + TWO_PI : mod;
};

const normalizeVec = (x: number, y: number): Point2D => {
    const len = Math.hypot(x, y) || 1;
    return { x: x / len, y: y / len };
};

/**
 * Deterministic lightweight pseudo-random in [0, 1) so SVG paths are identical
 * across SSR and client renders without hydration mismatches.
 */
const hash01 = (seed: number): number => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
};

interface EllipseArcTable {
    samples: number;
    cumLen: Float64Array;
    perimeter: number;
}

const buildEllipseArcTable = (rx: number, ry: number, samples = 360): EllipseArcTable => {
    const cumLen = new Float64Array(samples + 1);
    let prevX = rx;
    let prevY = 0;
    let total = 0;
    for (let i = 1; i <= samples; i += 1) {
        const theta = (i / samples) * TWO_PI;
        const x = rx * Math.cos(theta);
        const y = ry * Math.sin(theta);
        total += Math.hypot(x - prevX, y - prevY);
        cumLen[i] = total;
        prevX = x;
        prevY = y;
    }
    return { samples, cumLen, perimeter: total };
};

const arcLengthAtAngle = (table: EllipseArcTable, angle: number): number => {
    const norm = normalizeAngle(angle);
    const exactIdx = (norm / TWO_PI) * table.samples;
    const i0 = Math.floor(exactIdx);
    const frac = exactIdx - i0;
    const l0 = table.cumLen[i0];
    const l1 = table.cumLen[Math.min(i0 + 1, table.samples)];
    return l0 + (l1 - l0) * frac;
};

const angleAtArcLength = (table: EllipseArcTable, targetLength: number): number => {
    const wrapped = ((targetLength % table.perimeter) + table.perimeter) % table.perimeter;
    let lo = 0;
    let hi = table.samples;
    while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (table.cumLen[mid] < wrapped) {
            lo = mid + 1;
        } else {
            hi = mid;
        }
    }
    const i1 = Math.max(1, lo);
    const i0 = i1 - 1;
    const segLen = table.cumLen[i1] - table.cumLen[i0] || 1;
    const frac = (wrapped - table.cumLen[i0]) / segLen;
    return ((i0 + frac) / table.samples) * TWO_PI;
};

const ellipsePoint = (cx: number, cy: number, rx: number, ry: number, angle: number): Point2D => ({
    x: cx + rx * Math.cos(angle),
    y: cy + ry * Math.sin(angle),
});

const ellipseOutwardNormal = (rx: number, ry: number, angle: number): Point2D =>
    normalizeVec(Math.cos(angle) / rx, Math.sin(angle) / ry);

const approxQuadraticLength = (p0: Point2D, c: Point2D, p1: Point2D, steps = 16): number => {
    let total = 0;
    let prevX = p0.x;
    let prevY = p0.y;
    for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        const mt = 1 - t;
        const x = mt * mt * p0.x + 2 * mt * t * c.x + t * t * p1.x;
        const y = mt * mt * p0.y + 2 * mt * t * c.y + t * t * p1.y;
        total += Math.hypot(x - prevX, y - prevY);
        prevX = x;
        prevY = y;
    }
    return total;
};

/**
 * Generates structured SVG paths for a classic manga oval balloon with a seamlessly
 * fused crescent tail using true arc-length root sizing and explicit speaker pull directions.
 * Returns both the unified closed contour (for normal bubbles and shadows) and phase-locked
 * open sub-paths (so dashed whisper tails stay connected at both roots and at the tip).
 */
export const buildNormalBubbleParts = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailLength = 20,
): NormalBubbleParts => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(20, width / 2);
    const ry = Math.max(16, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    if (tailPosition === 'none') {
        const closedOval = [
            `M ${fmt(cx - rx)} ${fmt(cy)}`,
            `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx + rx)} ${fmt(cy)}`,
            `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx - rx)} ${fmt(cy)}`,
            'Z',
        ].join(' ');
        return {
            fillPath: closedOval,
            bodyArcPath: closedOval,
            bodyArcLength: arcTable.perimeter,
            tailLeg1Path: null,
            tailLeg1Length: 0,
            tailLeg2Path: null,
            tailLeg2Length: 0,
            tip: null,
        };
    }

    const theta = TAIL_ANGLES[tailPosition];
    const sCenter = arcLengthAtAngle(arcTable, theta);
    const halfRoot = Math.min(9.5, Math.max(6.5, arcTable.perimeter * 0.025));

    // In SVG (+y down), angle increases clockwise:
    // pStart is clockwise-past theta; pEnd is counter-clockwise-before theta.
    const aStart = angleAtArcLength(arcTable, sCenter + halfRoot);
    const aEnd = angleAtArcLength(arcTable, sCenter - halfRoot);
    const pStart = ellipsePoint(cx, cy, rx, ry, aStart);
    const pEnd = ellipsePoint(cx, cy, rx, ry, aEnd);
    const base = ellipsePoint(cx, cy, rx, ry, theta);

    const normal = ellipseOutwardNormal(rx, ry, theta);
    const pull = SPEAKER_PULL[tailPosition];
    const dir = normalizeVec(normal.x * 0.22 + pull.x * 0.78, normal.y * 0.22 + pull.y * 0.78);
    const bend = HOOK_BEND[tailPosition];

    const tip: Point2D = {
        x: base.x + dir.x * tailLength,
        y: base.y + dir.y * tailLength,
    };

    // Determine which root lies on the outer (speaker) side vs inner side so curves mirror cleanly
    const startDotPull = (pStart.x - base.x) * pull.x + (pStart.y - base.y) * pull.y;
    const isStartOuter = startDotPull >= 0;

    const outerBendMag = tailLength * 0.14;
    const innerBendMag = tailLength * 0.11;

    const bendEnd = isStartOuter ? innerBendMag : outerBendMag;
    const bendStart = isStartOuter ? outerBendMag : innerBendMag;

    const cEnd: Point2D = {
        x: (pEnd.x + tip.x) / 2 + bend.x * bendEnd,
        y: (pEnd.y + tip.y) / 2 + bend.y * bendEnd,
    };
    const cStart: Point2D = {
        x: (pStart.x + tip.x) / 2 + bend.x * bendStart,
        y: (pStart.y + tip.y) / 2 + bend.y * bendStart,
    };

    const bodyArcPath = `M ${fmt(pStart.x)} ${fmt(pStart.y)} A ${fmt(rx)} ${fmt(ry)} 0 1 1 ${fmt(pEnd.x)} ${fmt(pEnd.y)}`;
    const tailLeg1Path = `M ${fmt(pEnd.x)} ${fmt(pEnd.y)} Q ${fmt(cEnd.x)} ${fmt(cEnd.y)} ${fmt(tip.x)} ${fmt(tip.y)}`;
    const tailLeg2Path = `M ${fmt(tip.x)} ${fmt(tip.y)} Q ${fmt(cStart.x)} ${fmt(cStart.y)} ${fmt(pStart.x)} ${fmt(pStart.y)}`;

    const fillPath = [
        bodyArcPath,
        `Q ${fmt(cEnd.x)} ${fmt(cEnd.y)} ${fmt(tip.x)} ${fmt(tip.y)}`,
        `Q ${fmt(cStart.x)} ${fmt(cStart.y)} ${fmt(pStart.x)} ${fmt(pStart.y)}`,
        'Z',
    ].join(' ');

    return {
        fillPath,
        bodyArcPath,
        bodyArcLength: Math.max(1, arcTable.perimeter - halfRoot * 2),
        tailLeg1Path,
        tailLeg1Length: approxQuadraticLength(pEnd, cEnd, tip),
        tailLeg2Path,
        tailLeg2Length: approxQuadraticLength(tip, cStart, pStart),
        tip,
    };
};

/**
 * Generates a single continuous closed SVG path for a classic manga oval balloon
 * with a curved pointed tail seamlessly fused into the outline.
 */
export const buildNormalBubblePath = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailLength = 20,
): string => buildNormalBubbleParts(width, height, tailPosition, tailLength).fillPath;

/**
 * Generates an authentic spiky manga shout burst ("uni-flash" style) using true arc-length
 * spacing around the ellipse so every spike on all four sides has balanced base width,
 * true outward normal reach, concave Bézier valleys, and guaranteed sharp non-beveled tips.
 */
export const buildShoutBubbleGeometry = (width: number, height: number): ShoutBubbleGeometry => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(36, width / 2);
    const ry = Math.max(24, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    const rawCount = Math.round(arcTable.perimeter / 28);
    const spikeCount = Math.max(14, Math.min(28, rawCount % 2 === 0 ? rawCount : rawCount + 1));
    const pitch = arcTable.perimeter / spikeCount;

    const valleys: Point2D[] = [];
    for (let i = 0; i < spikeCount; i += 1) {
        const sValley = i * pitch;
        const aValley = angleAtArcLength(arcTable, sValley);
        const edge = ellipsePoint(cx, cy, rx, ry, aValley);
        const normal = ellipseOutwardNormal(rx, ry, aValley);
        const valleyInset = 2.5 + hash01(i * 7 + 3) * 3.0;
        valleys.push({
            x: edge.x - normal.x * valleyInset,
            y: edge.y - normal.y * valleyInset,
        });
    }

    const parts: string[] = [];
    const spikes: ShoutBubbleGeometry['spikes'] = [];

    for (let i = 0; i < spikeCount; i += 1) {
        const vIn = valleys[i];
        const vOut = valleys[(i + 1) % spikeCount];
        const jitter = (hash01(i * 3 + 1) - 0.5) * 0.14;
        const sTip = (i + 0.5 + jitter) * pitch;
        const aTip = angleAtArcLength(arcTable, sTip);
        const edge = ellipsePoint(cx, cy, rx, ry, aTip);
        const normal = ellipseOutwardNormal(rx, ry, aTip);

        const isMajor = i % 2 === 0;
        const spikeReach = (isMajor ? 18 : 11) + hash01(i * 5 + 2) * (isMajor ? 6 : 4);
        const tip: Point2D = {
            x: edge.x + normal.x * spikeReach,
            y: edge.y + normal.y * spikeReach,
        };

        // Pull control points inward along -normal for classic concave manga burst curves
        // while keeping tip interior angles crisp (>= ~30 deg) so miter joins never bevel flat
        const curvePull = (spikeReach + 4) * 0.16;
        const cIn: Point2D = {
            x: (vIn.x + tip.x) / 2 - normal.x * curvePull,
            y: (vIn.y + tip.y) / 2 - normal.y * curvePull,
        };
        const cOut: Point2D = {
            x: (tip.x + vOut.x) / 2 - normal.x * curvePull,
            y: (tip.y + vOut.y) / 2 - normal.y * curvePull,
        };

        spikes.push({ valleyIn: vIn, cIn, tip, cOut, valleyOut: vOut });

        if (i === 0) {
            parts.push(`M ${fmt(vIn.x)} ${fmt(vIn.y)}`);
        }
        parts.push(`Q ${fmt(cIn.x)} ${fmt(cIn.y)} ${fmt(tip.x)} ${fmt(tip.y)}`);
        parts.push(`Q ${fmt(cOut.x)} ${fmt(cOut.y)} ${fmt(vOut.x)} ${fmt(vOut.y)}`);
    }

    parts.push('Z');
    return { path: parts.join(' '), spikes };
};

export const buildShoutBubblePath = (width: number, height: number): string =>
    buildShoutBubbleGeometry(width, height).path;

/**
 * Generates a fluffy manga cloud thought balloon using equal arc-length puff spacing
 * so lobes stay uniformly round on all sides, plus 3 cleanly separated trailing bubbles
 * curving diagonally outward toward the speaker.
 */
export const buildThoughtBubble = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
): { path: string; dots: ThoughtDot[] } => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(28, width / 2);
    const ry = Math.max(20, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    const rawBumps = Math.round(arcTable.perimeter / 30);
    // Even count + half-pitch offset places a lush rounded puff symmetrically at both 3 & 9 o'clock
    const bumpCount = Math.max(10, Math.min(20, rawBumps % 2 === 0 ? rawBumps : rawBumps + 1));
    const pitch = arcTable.perimeter / bumpCount;

    const anchors: Point2D[] = [];
    for (let i = 0; i < bumpCount; i += 1) {
        const a = angleAtArcLength(arcTable, (i + 0.5) * pitch);
        const edge = ellipsePoint(cx, cy, rx, ry, a);
        const normal = ellipseOutwardNormal(rx, ry, a);
        const wobble = (hash01(i * 11 + 4) - 0.5) * 2.2;
        anchors.push({
            x: edge.x + normal.x * wobble,
            y: edge.y + normal.y * wobble,
        });
    }

    const parts: string[] = [`M ${fmt(anchors[0].x)} ${fmt(anchors[0].y)}`];
    let sagittaSum = 0;
    for (let i = 0; i < bumpCount; i += 1) {
        const p1 = anchors[i];
        const p2 = anchors[(i + 1) % bumpCount];
        const chord = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const r = Math.max(chord * 0.58, 10);
        const halfC = chord / 2;
        sagittaSum += r - Math.sqrt(Math.max(0, r * r - halfC * halfC));
        parts.push(`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(p2.x)} ${fmt(p2.y)}`);
    }
    const avgSagitta = sagittaSum / bumpCount;
    parts.push('Z');

    const dots: ThoughtDot[] = [];
    if (tailPosition !== 'none') {
        const theta = TAIL_ANGLES[tailPosition];
        const base = ellipsePoint(cx, cy, rx, ry, theta);
        const normal = ellipseOutwardNormal(rx, ry, theta);
        const pull = SPEAKER_PULL[tailPosition];
        const bend = HOOK_BEND[tailPosition];

        // Start cleanly outside the outer cloud puff apex rather than inside the base ellipse
        const dir = normalizeVec(normal.x * 0.25 + pull.x * 0.75, normal.y * 0.25 + pull.y * 0.75);
        // Curve gently further outward toward the speaker side (opposite of inward hook bend)
        const outwardSweep = { x: -bend.x, y: -bend.y };

        const cloudOuterX = base.x + normal.x * (avgSagitta + 2);
        const cloudOuterY = base.y + normal.y * (avgSagitta + 2);

        const specs = [
            { step: 13.0, curve: 0.0, r: 5.4 },
            { step: 29.5, curve: 3.0, r: 3.8 },
            { step: 42.5, curve: 7.0, r: 2.4 },
        ];
        for (const s of specs) {
            dots.push({
                cx: Number((cloudOuterX + dir.x * s.step + outwardSweep.x * s.curve).toFixed(2)),
                cy: Number((cloudOuterY + dir.y * s.step + outwardSweep.y * s.curve).toFixed(2)),
                r: s.r,
            });
        }
    }

    return { path: parts.join(' '), dots };
};

/**
 * Computes a phase-locked SVG `strokeDasharray` for an open path of length `length`
 * so the stroke is guaranteed to start AND end on a solid ink dash (never a blank gap).
 */
export const computePhaseLockedDash = (
    length: number,
    targetDash = 7,
    targetGap = 4.5,
    minDashes = 2,
): string => {
    const safeLen = Math.max(1, length);
    const n = Math.max(minDashes, Math.round((safeLen + targetGap) / (targetDash + targetGap)));
    const gap = Math.min(targetGap, (safeLen * 0.42) / Math.max(1, n - 1));
    const dash = Math.max(1, (safeLen - (n - 1) * gap) / n);
    return `${fmt(dash)} ${fmt(gap)}`;
};

/**
 * Computes a seamless SVG `strokeDasharray` for a closed loop of length `length`
 * so dashes divide evenly around the full perimeter with no double-dash seam.
 */
export const computeClosedLoopDash = (length: number, targetDash = 7, targetGap = 4.5): string => {
    const safeLen = Math.max(1, length);
    const n = Math.max(6, Math.round(safeLen / (targetDash + targetGap)));
    const period = safeLen / n;
    const ratio = targetDash / (targetDash + targetGap);
    return `${fmt(period * ratio)} ${fmt(period * (1 - ratio))}`;
};
