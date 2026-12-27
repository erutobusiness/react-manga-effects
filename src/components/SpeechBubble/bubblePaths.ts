export type BubbleTailPosition =
    'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'left' | 'right' | 'none';

export type BubbleTailStyle =
    'auto' | 'curved' | 'straight' | 'slash' | 'lightning' | 'dots' | 'wavy' | 'none';

export type ResolvedTailStyle = Exclude<BubbleTailStyle, 'auto'>;

export interface ThoughtDot {
    cx: number;
    cy: number;
    r: number;
}

export interface Point2D {
    x: number;
    y: number;
}

export interface LineSegment {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    width?: number;
}

export interface TailMetrics {
    rootWidth: number;
    tailLength: number;
    pStart: Point2D;
    pEnd: Point2D;
    tip: Point2D;
}

export interface NormalBubbleParts {
    /** Unified closed path for main fill and drop shadow */
    fillPath: string;
    /** Closed body contour without tail (used cleanly for doubleBorder inset outlines) */
    bodyClosedPath: string;
    /** Open body arc from tail start to tail end (or closed contour when no tail / slash) */
    bodyArcPath: string;
    bodyArcLength: number;
    /** Open tail leg 1 from clockwise tail root to tip (null when no fused tail) */
    tailLeg1Path: string | null;
    tailLeg1Length: number;
    /** Open tail leg 2 from tip back to counter-clockwise tail root (null when no fused tail) */
    tailLeg2Path: string | null;
    tailLeg2Length: number;
    /** Optional slash tick line for modern fukidesign.com slash tails */
    slashLine: LineSegment | null;
    /** Exact tail geometry for automated proportion & direction assertions */
    tailMetrics: TailMetrics | null;
    /** Exact tip point for backward-compatible verification */
    tip: Point2D | null;
    /** Raw polyline points for lightning tail leg 1 & leg 2 (for self-intersection checks) */
    tailLeg1Points?: Point2D[];
    tailLeg2Points?: Point2D[];
}

export interface ShoutBubbleGeometry {
    path: string;
    maxReach: number;
    /** Every spike tip and adjacent concave control points for geometric invariant checks */
    spikes: Array<{
        valleyIn: Point2D;
        cIn: Point2D;
        tip: Point2D;
        cOut: Point2D;
        valleyOut: Point2D;
        reach: number;
        isMajor: boolean;
    }>;
}

export interface FlashBubbleGeometry {
    corePath: string;
    rays: LineSegment[];
}

export interface UnderlineBubbleGeometry {
    path: string;
    fillPath: string;
}

export interface CheerfulBubbleGeometry {
    parts: NormalBubbleParts;
    accents: LineSegment[];
}

const TAIL_ANGLES: Record<Exclude<BubbleTailPosition, 'none'>, number> = {
    'bottom-left': (124 * Math.PI) / 180,
    'bottom-right': (56 * Math.PI) / 180,
    'top-left': (-124 * Math.PI) / 180,
    'top-right': (-56 * Math.PI) / 180,
    left: Math.PI,
    right: 0,
};

/**
 * Tucked anchor angles for thought dots so bubbles nest naturally underneath
 * the cloud contour (like fukidesign.com) rather than flying off the side corners.
 */
const THOUGHT_DOT_ANGLES: Record<Exclude<BubbleTailPosition, 'none'>, number> = {
    'bottom-left': (112 * Math.PI) / 180,
    'bottom-right': (68 * Math.PI) / 180,
    'top-left': (-112 * Math.PI) / 180,
    'top-right': (-68 * Math.PI) / 180,
    left: Math.PI,
    right: 0,
};

/**
 * Explicit outward screen-space speaker directions (+x right, +y down) for spoken tails.
 */
const SPEAKER_PULL: Record<Exclude<BubbleTailPosition, 'none'>, Point2D> = {
    'bottom-left': { x: -0.58, y: 0.81 },
    'bottom-right': { x: 0.58, y: 0.81 },
    'top-left': { x: -0.58, y: -0.81 },
    'top-right': { x: 0.58, y: -0.81 },
    left: { x: -0.98, y: 0.18 },
    right: { x: 0.98, y: 0.18 },
};

/**
 * Compact, steeper downward-tucked directions for thought dots matching fukidesign.com.
 */
const THOUGHT_DOT_PULL: Record<Exclude<BubbleTailPosition, 'none'>, Point2D> = {
    'bottom-left': { x: -0.36, y: 0.93 },
    'bottom-right': { x: 0.36, y: 0.93 },
    'top-left': { x: -0.36, y: -0.93 },
    'top-right': { x: 0.36, y: -0.93 },
    left: { x: -0.95, y: 0.31 },
    right: { x: 0.95, y: 0.31 },
};

/**
 * Lateral bend direction perpendicular to speaker pull for sleek manga crescent hooks.
 */
const HOOK_BEND: Record<Exclude<BubbleTailPosition, 'none'>, Point2D> = {
    'bottom-left': { x: 0.81, y: 0.58 },
    'bottom-right': { x: -0.81, y: 0.58 },
    'top-left': { x: 0.81, y: -0.58 },
    'top-right': { x: -0.81, y: -0.58 },
    left: { x: 0.18, y: -0.98 },
    right: { x: -0.18, y: -0.98 },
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

const polylineLength = (pts: Point2D[]): number => {
    let total = 0;
    for (let i = 1; i < pts.length; i += 1) {
        total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }
    return total;
};

/**
 * Calibrated slim manga tail proportions matching fukidesign.com (root ~13-17% of height,
 * length ~24-28% of height) so tails look crisp and refined rather than bulky.
 */
export const computeTailDimensions = (
    height: number,
    overrideLength?: number,
): { halfRoot: number; tailLength: number } => {
    const safeH = Math.max(36, height);
    const halfRoot = Math.min(5.6, Math.max(4.0, safeH * 0.08));
    const tailLength = overrideLength ?? Math.min(18, Math.max(13.5, safeH * 0.25));
    return { halfRoot, tailLength };
};

interface BuiltTailSubpaths {
    /** Commands continuing from pEnd -> tip -> pStart (without leading M or trailing Z) */
    fusedCommands: string;
    tailLeg1Path: string;
    tailLeg1Length: number;
    tailLeg2Path: string;
    tailLeg2Length: number;
    slashLine: LineSegment | null;
    metrics: TailMetrics;
    leg1Points?: Point2D[];
    leg2Points?: Point2D[];
}

const buildTailGeometry = (
    pStart: Point2D,
    pEnd: Point2D,
    base: Point2D,
    normal: Point2D,
    tailPosition: Exclude<BubbleTailPosition, 'none'>,
    tailStyle: Exclude<ResolvedTailStyle, 'none' | 'dots'>,
    tailLength: number,
): BuiltTailSubpaths => {
    const pull = SPEAKER_PULL[tailPosition];
    const bend = HOOK_BEND[tailPosition];
    const dir = normalizeVec(normal.x * 0.22 + pull.x * 0.78, normal.y * 0.22 + pull.y * 0.78);

    const effectiveLen =
        tailStyle === 'lightning'
            ? tailLength * 1.32
            : tailStyle === 'wavy'
              ? tailLength * 1.18
              : tailLength;

    const tip: Point2D = {
        x: base.x + dir.x * effectiveLen,
        y: base.y + dir.y * effectiveLen,
    };

    const metrics: TailMetrics = {
        rootWidth: Math.hypot(pEnd.x - pStart.x, pEnd.y - pStart.y),
        tailLength: effectiveLen,
        pStart,
        pEnd,
        tip,
    };

    if (tailStyle === 'slash') {
        // Modern fukidesign.com diagonal slash cutting cleanly across the contour opening
        const slashHalf = Math.max(7.5, tailLength * 0.52);
        const slashLine: LineSegment = {
            x1: base.x - dir.x * (slashHalf * 0.48),
            y1: base.y - dir.y * (slashHalf * 0.48),
            x2: base.x + dir.x * (slashHalf * 1.05),
            y2: base.y + dir.y * (slashHalf * 1.05),
        };
        const bridge = `L ${fmt(pStart.x)} ${fmt(pStart.y)}`;
        return {
            fusedCommands: bridge,
            tailLeg1Path: `M ${fmt(pEnd.x)} ${fmt(pEnd.y)} L ${fmt(pStart.x)} ${fmt(pStart.y)}`,
            tailLeg1Length: metrics.rootWidth,
            tailLeg2Path: '',
            tailLeg2Length: 0,
            slashLine,
            metrics,
        };
    }

    if (tailStyle === 'straight') {
        const leg1 = `M ${fmt(pEnd.x)} ${fmt(pEnd.y)} L ${fmt(tip.x)} ${fmt(tip.y)}`;
        const leg2 = `M ${fmt(tip.x)} ${fmt(tip.y)} L ${fmt(pStart.x)} ${fmt(pStart.y)}`;
        return {
            fusedCommands: `L ${fmt(tip.x)} ${fmt(tip.y)} L ${fmt(pStart.x)} ${fmt(pStart.y)}`,
            tailLeg1Path: leg1,
            tailLeg1Length: Math.hypot(tip.x - pEnd.x, tip.y - pEnd.y),
            tailLeg2Path: leg2,
            tailLeg2Length: Math.hypot(pStart.x - tip.x, pStart.y - tip.y),
            slashLine: null,
            metrics,
        };
    }

    if (tailStyle === 'lightning') {
        // Non-self-intersecting comic/electronic zigzag lightning bolt tail built by
        // offsetting a 3-segment centerline strictly onto the pEnd and pStart sides.
        const perp = { x: -dir.y, y: dir.x };
        // Ensure sideEnd points from base toward pEnd so left/right edges never cross
        const endDotPerp = (pEnd.x - base.x) * perp.x + (pEnd.y - base.y) * perp.y;
        const sideSign = endDotPerp >= 0 ? 1 : -1;
        const sideVec = { x: perp.x * sideSign, y: perp.y * sideSign };
        const halfRoot = metrics.rootWidth / 2;

        // Centerline jogs sharply to sideVec, snaps back, then bolts to tip
        const jogSign = tailPosition.includes('left') || tailPosition === 'left' ? -1 : 1;
        const jog = { x: perp.x * jogSign, y: perp.y * jogSign };
        const c1: Point2D = {
            x: base.x + dir.x * (effectiveLen * 0.42) + jog.x * (effectiveLen * 0.24),
            y: base.y + dir.y * (effectiveLen * 0.42) + jog.y * (effectiveLen * 0.24),
        };
        const c2: Point2D = {
            x: base.x + dir.x * (effectiveLen * 0.56) - jog.x * (effectiveLen * 0.14),
            y: base.y + dir.y * (effectiveLen * 0.56) - jog.y * (effectiveLen * 0.14),
        };
        const boltTip: Point2D = {
            x: base.x + dir.x * effectiveLen + jog.x * (effectiveLen * 0.18),
            y: base.y + dir.y * effectiveLen + jog.y * (effectiveLen * 0.18),
        };
        metrics.tip = boltTip;

        const w1 = halfRoot * 0.62;
        const w2 = halfRoot * 0.38;

        const r1: Point2D = { x: c1.x + sideVec.x * w1, y: c1.y + sideVec.y * w1 };
        const r2: Point2D = { x: c2.x + sideVec.x * w2, y: c2.y + sideVec.y * w2 };
        const l2: Point2D = { x: c2.x - sideVec.x * w2, y: c2.y - sideVec.y * w2 };
        const l1: Point2D = { x: c1.x - sideVec.x * w1, y: c1.y - sideVec.y * w1 };

        const pts1 = [pEnd, r1, r2, boltTip];
        const pts2 = [boltTip, l2, l1, pStart];
        const leg1 = `M ${fmt(pEnd.x)} ${fmt(pEnd.y)} L ${fmt(r1.x)} ${fmt(r1.y)} L ${fmt(r2.x)} ${fmt(r2.y)} L ${fmt(boltTip.x)} ${fmt(boltTip.y)}`;
        const leg2 = `M ${fmt(boltTip.x)} ${fmt(boltTip.y)} L ${fmt(l2.x)} ${fmt(l2.y)} L ${fmt(l1.x)} ${fmt(l1.y)} L ${fmt(pStart.x)} ${fmt(pStart.y)}`;
        const fused = `L ${fmt(r1.x)} ${fmt(r1.y)} L ${fmt(r2.x)} ${fmt(r2.y)} L ${fmt(boltTip.x)} ${fmt(boltTip.y)} L ${fmt(l2.x)} ${fmt(l2.y)} L ${fmt(l1.x)} ${fmt(l1.y)} L ${fmt(pStart.x)} ${fmt(pStart.y)}`;
        return {
            fusedCommands: fused,
            tailLeg1Path: leg1,
            tailLeg1Length: polylineLength(pts1),
            tailLeg2Path: leg2,
            tailLeg2Length: polylineLength(pts2),
            slashLine: null,
            metrics,
            leg1Points: pts1,
            leg2Points: pts2,
        };
    }

    if (tailStyle === 'wavy') {
        // Trembling S-curved squiggly tail (fukidesign.com ブルブル / お悩み style)
        const perp = { x: -dir.y, y: dir.x };
        const amp = Math.max(3.6, effectiveLen * 0.22);
        const c1a: Point2D = {
            x: pEnd.x + dir.x * (effectiveLen * 0.34) + perp.x * amp,
            y: pEnd.y + dir.y * (effectiveLen * 0.34) + perp.y * amp,
        };
        const c1b: Point2D = {
            x: pEnd.x + dir.x * (effectiveLen * 0.68) - perp.x * (amp * 0.85),
            y: pEnd.y + dir.y * (effectiveLen * 0.68) - perp.y * (amp * 0.85),
        };
        const c2a: Point2D = {
            x: pStart.x + dir.x * (effectiveLen * 0.68) - perp.x * (amp * 1.15),
            y: pStart.y + dir.y * (effectiveLen * 0.68) - perp.y * (amp * 1.15),
        };
        const c2b: Point2D = {
            x: pStart.x + dir.x * (effectiveLen * 0.34) + perp.x * (amp * 0.55),
            y: pStart.y + dir.y * (effectiveLen * 0.34) + perp.y * (amp * 0.55),
        };
        const leg1 = `M ${fmt(pEnd.x)} ${fmt(pEnd.y)} C ${fmt(c1a.x)} ${fmt(c1a.y)} ${fmt(c1b.x)} ${fmt(c1b.y)} ${fmt(tip.x)} ${fmt(tip.y)}`;
        const leg2 = `M ${fmt(tip.x)} ${fmt(tip.y)} C ${fmt(c2a.x)} ${fmt(c2a.y)} ${fmt(c2b.x)} ${fmt(c2b.y)} ${fmt(pStart.x)} ${fmt(pStart.y)}`;
        const fused = `C ${fmt(c1a.x)} ${fmt(c1a.y)} ${fmt(c1b.x)} ${fmt(c1b.y)} ${fmt(tip.x)} ${fmt(tip.y)} C ${fmt(c2a.x)} ${fmt(c2a.y)} ${fmt(c2b.x)} ${fmt(c2b.y)} ${fmt(pStart.x)} ${fmt(pStart.y)}`;
        return {
            fusedCommands: fused,
            tailLeg1Path: leg1,
            tailLeg1Length: Math.hypot(tip.x - pEnd.x, tip.y - pEnd.y) * 1.15,
            tailLeg2Path: leg2,
            tailLeg2Length: Math.hypot(pStart.x - tip.x, pStart.y - tip.y) * 1.15,
            slashLine: null,
            metrics,
        };
    }

    // Default: 'curved' — sleek manga crescent hook with mirror-clean curve control points
    const startDotPull = (pStart.x - base.x) * pull.x + (pStart.y - base.y) * pull.y;
    const isStartOuter = startDotPull >= 0;

    const outerBendMag = effectiveLen * 0.13;
    const innerBendMag = effectiveLen * 0.09;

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

    const leg1 = `M ${fmt(pEnd.x)} ${fmt(pEnd.y)} Q ${fmt(cEnd.x)} ${fmt(cEnd.y)} ${fmt(tip.x)} ${fmt(tip.y)}`;
    const leg2 = `M ${fmt(tip.x)} ${fmt(tip.y)} Q ${fmt(cStart.x)} ${fmt(cStart.y)} ${fmt(pStart.x)} ${fmt(pStart.y)}`;
    const fused = `Q ${fmt(cEnd.x)} ${fmt(cEnd.y)} ${fmt(tip.x)} ${fmt(tip.y)} Q ${fmt(cStart.x)} ${fmt(cStart.y)} ${fmt(pStart.x)} ${fmt(pStart.y)}`;

    return {
        fusedCommands: fused,
        tailLeg1Path: leg1,
        tailLeg1Length: approxQuadraticLength(pEnd, cEnd, tip),
        tailLeg2Path: leg2,
        tailLeg2Length: approxQuadraticLength(tip, cStart, pStart),
        slashLine: null,
        metrics,
    };
};

/**
 * Generates structured SVG paths for a classic manga oval balloon with slim fukidesign.com
 * tail proportions, supporting curved, straight, slash, lightning, wavy, and none tails.
 */
export const buildNormalBubbleParts = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailLength?: number,
    tailStyle: ResolvedTailStyle = 'curved',
): NormalBubbleParts => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(20, width / 2);
    const ry = Math.max(16, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    const closedOval = [
        `M ${fmt(cx - rx)} ${fmt(cy)}`,
        `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx + rx)} ${fmt(cy)}`,
        `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx - rx)} ${fmt(cy)}`,
        'Z',
    ].join(' ');

    if (tailPosition === 'none' || tailStyle === 'none' || tailStyle === 'dots') {
        return {
            fillPath: closedOval,
            bodyClosedPath: closedOval,
            bodyArcPath: closedOval,
            bodyArcLength: arcTable.perimeter,
            tailLeg1Path: null,
            tailLeg1Length: 0,
            tailLeg2Path: null,
            tailLeg2Length: 0,
            slashLine: null,
            tailMetrics: null,
            tip: null,
        };
    }

    const { halfRoot: rawHalfRoot, tailLength: resolvedLen } = computeTailDimensions(
        height,
        tailLength,
    );
    const halfRoot = tailStyle === 'slash' ? Math.min(4.2, rawHalfRoot * 0.78) : rawHalfRoot;

    const theta = TAIL_ANGLES[tailPosition];
    const sCenter = arcLengthAtAngle(arcTable, theta);
    const aStart = angleAtArcLength(arcTable, sCenter + halfRoot);
    const aEnd = angleAtArcLength(arcTable, sCenter - halfRoot);
    const pStart = ellipsePoint(cx, cy, rx, ry, aStart);
    const pEnd = ellipsePoint(cx, cy, rx, ry, aEnd);
    const base = ellipsePoint(cx, cy, rx, ry, theta);
    const normal = ellipseOutwardNormal(rx, ry, theta);

    const tail = buildTailGeometry(
        pStart,
        pEnd,
        base,
        normal,
        tailPosition,
        tailStyle,
        resolvedLen,
    );

    const bodyArcPath = `M ${fmt(pStart.x)} ${fmt(pStart.y)} A ${fmt(rx)} ${fmt(ry)} 0 1 1 ${fmt(pEnd.x)} ${fmt(pEnd.y)}`;
    const fillPath = `${bodyArcPath} ${tail.fusedCommands} Z`;

    return {
        fillPath,
        bodyClosedPath: closedOval,
        bodyArcPath,
        bodyArcLength: Math.max(1, arcTable.perimeter - halfRoot * 2),
        tailLeg1Path: tail.slashLine ? null : tail.tailLeg1Path,
        tailLeg1Length: tail.slashLine ? 0 : tail.tailLeg1Length,
        tailLeg2Path: tail.slashLine ? null : tail.tailLeg2Path,
        tailLeg2Length: tail.slashLine ? 0 : tail.tailLeg2Length,
        slashLine: tail.slashLine,
        tailMetrics: tail.metrics,
        tip: tail.metrics.tip,
        tailLeg1Points: tail.leg1Points,
        tailLeg2Points: tail.leg2Points,
    };
};

export const buildNormalBubblePath = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailLength?: number,
    tailStyle: ResolvedTailStyle = 'curved',
): string => buildNormalBubbleParts(width, height, tailPosition, tailLength, tailStyle).fillPath;

/**
 * Generates a clockwise rectangle or rounded-rectangle speech bubble (fukidesign.com
 * 四角タイプ / ゆるーい角丸) with the tail seamlessly cut into the perimeter edge.
 */
export const buildRectBubbleParts = (
    width: number,
    height: number,
    cornerRadius: number,
    tailPosition: BubbleTailPosition,
    tailStyle: ResolvedTailStyle = 'curved',
): NormalBubbleParts => {
    const w = Math.max(44, width);
    const h = Math.max(36, height);
    const r = Math.min(cornerRadius, w * 0.35, h * 0.42);
    const perimeter = 2 * (w - 2 * r) + 2 * (h - 2 * r) + 2 * Math.PI * r;

    const closedBox =
        r <= 0.5
            ? `M 0 0 L ${fmt(w)} 0 L ${fmt(w)} ${fmt(h)} L 0 ${fmt(h)} Z`
            : [
                  `M ${fmt(r)} 0`,
                  `L ${fmt(w - r)} 0`,
                  `Q ${fmt(w)} 0 ${fmt(w)} ${fmt(r)}`,
                  `L ${fmt(w)} ${fmt(h - r)}`,
                  `Q ${fmt(w)} ${fmt(h)} ${fmt(w - r)} ${fmt(h)}`,
                  `L ${fmt(r)} ${fmt(h)}`,
                  `Q 0 ${fmt(h)} 0 ${fmt(h - r)}`,
                  `L 0 ${fmt(r)}`,
                  `Q 0 0 ${fmt(r)} 0`,
                  'Z',
              ].join(' ');

    if (tailPosition === 'none' || tailStyle === 'none' || tailStyle === 'dots') {
        return {
            fillPath: closedBox,
            bodyClosedPath: closedBox,
            bodyArcPath: closedBox,
            bodyArcLength: perimeter,
            tailLeg1Path: null,
            tailLeg1Length: 0,
            tailLeg2Path: null,
            tailLeg2Length: 0,
            slashLine: null,
            tailMetrics: null,
            tip: null,
        };
    }

    const { halfRoot: rawHalf, tailLength: resolvedLen } = computeTailDimensions(h);
    const halfRoot = tailStyle === 'slash' ? Math.min(4.0, rawHalf * 0.78) : rawHalf;

    // Anchor along the appropriate straight edge with generous corner clearance
    const xInset = Math.min(w * 0.28, Math.max(r + halfRoot + 10, w * 0.24));
    const yMid = h / 2;

    let base: Point2D;
    let pStart: Point2D;
    let pEnd: Point2D;
    let normal: Point2D;

    // Perimeter traversal is clockwise: top (L->R), right (T->B), bottom (R->L), left (B->T).
    // pStart is clockwise-after the opening; pEnd is clockwise-before the opening.
    if (tailPosition === 'bottom-left' || tailPosition === 'bottom-right') {
        const ax = tailPosition === 'bottom-left' ? xInset : w - xInset;
        const clampedX = Math.max(r + halfRoot + 4, Math.min(w - r - halfRoot - 4, ax));
        base = { x: clampedX, y: h };
        pStart = { x: clampedX - halfRoot, y: h };
        pEnd = { x: clampedX + halfRoot, y: h };
        normal = { x: 0, y: 1 };
    } else if (tailPosition === 'top-left' || tailPosition === 'top-right') {
        const ax = tailPosition === 'top-left' ? xInset : w - xInset;
        const clampedX = Math.max(r + halfRoot + 4, Math.min(w - r - halfRoot - 4, ax));
        base = { x: clampedX, y: 0 };
        pStart = { x: clampedX + halfRoot, y: 0 };
        pEnd = { x: clampedX - halfRoot, y: 0 };
        normal = { x: 0, y: -1 };
    } else if (tailPosition === 'left') {
        const clampedY = Math.max(r + halfRoot + 4, Math.min(h - r - halfRoot - 4, yMid));
        base = { x: 0, y: clampedY };
        pStart = { x: 0, y: clampedY - halfRoot };
        pEnd = { x: 0, y: clampedY + halfRoot };
        normal = { x: -1, y: 0 };
    } else {
        const clampedY = Math.max(r + halfRoot + 4, Math.min(h - r - halfRoot - 4, yMid));
        base = { x: w, y: clampedY };
        pStart = { x: w, y: clampedY + halfRoot };
        pEnd = { x: w, y: clampedY - halfRoot };
        normal = { x: 1, y: 0 };
    }

    const tail = buildTailGeometry(
        pStart,
        pEnd,
        base,
        normal,
        tailPosition,
        tailStyle,
        resolvedLen,
    );

    const cornerTR =
        r > 0.5 ? `L ${fmt(w - r)} 0 Q ${fmt(w)} 0 ${fmt(w)} ${fmt(r)}` : `L ${fmt(w)} 0`;
    const cornerBR =
        r > 0.5
            ? `L ${fmt(w)} ${fmt(h - r)} Q ${fmt(w)} ${fmt(h)} ${fmt(w - r)} ${fmt(h)}`
            : `L ${fmt(w)} ${fmt(h)}`;
    const cornerBL =
        r > 0.5 ? `L ${fmt(r)} ${fmt(h)} Q 0 ${fmt(h)} 0 ${fmt(h - r)}` : `L 0 ${fmt(h)}`;
    const cornerTL = r > 0.5 ? `L 0 ${fmt(r)} Q 0 0 ${fmt(r)} 0` : `L 0 0`;

    let bodyArcPath: string;
    if (tailPosition === 'bottom-left' || tailPosition === 'bottom-right') {
        bodyArcPath = `M ${fmt(pStart.x)} ${fmt(pStart.y)} ${cornerBL} ${cornerTL} ${cornerTR} ${cornerBR} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`;
    } else if (tailPosition === 'top-left' || tailPosition === 'top-right') {
        bodyArcPath = `M ${fmt(pStart.x)} ${fmt(pStart.y)} ${cornerTR} ${cornerBR} ${cornerBL} ${cornerTL} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`;
    } else if (tailPosition === 'left') {
        bodyArcPath = `M ${fmt(pStart.x)} ${fmt(pStart.y)} ${cornerTL} ${cornerTR} ${cornerBR} ${cornerBL} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`;
    } else {
        bodyArcPath = `M ${fmt(pStart.x)} ${fmt(pStart.y)} ${cornerBR} ${cornerBL} ${cornerTL} ${cornerTR} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`;
    }

    const fillPath = `${bodyArcPath} ${tail.fusedCommands} Z`;
    return {
        fillPath,
        bodyClosedPath: closedBox,
        bodyArcPath,
        bodyArcLength: Math.max(1, perimeter - halfRoot * 2),
        tailLeg1Path: tail.slashLine ? null : tail.tailLeg1Path,
        tailLeg1Length: tail.slashLine ? 0 : tail.tailLeg1Length,
        tailLeg2Path: tail.slashLine ? null : tail.tailLeg2Path,
        tailLeg2Length: tail.slashLine ? 0 : tail.tailLeg2Length,
        slashLine: tail.slashLine,
        tailMetrics: tail.metrics,
        tip: tail.metrics.tip,
        tailLeg1Points: tail.leg1Points,
        tailLeg2Points: tail.leg2Points,
    };
};

/**
 * Generates an asymmetric faceted comic hexagon (fukidesign.com カクカクタイプ / ポップカクカク)
 * with seamlessly fused straight, curved, lightning, or slash tail.
 */
export const buildPolygonBubbleParts = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailStyle: ResolvedTailStyle = 'straight',
): NormalBubbleParts => {
    const w = Math.max(60, width);
    const h = Math.max(40, height);
    const bevelX = Math.min(18, w * 0.12);

    // Subtle manga-style faceted 6-gon in clockwise order (keeps text box cleanly inside)
    const verts: Point2D[] = [
        { x: bevelX, y: 1.5 }, // 0: top-left
        { x: w - bevelX * 0.85, y: 0 }, // 1: top-right
        { x: w + 3, y: h * 0.48 }, // 2: mid-right
        { x: w - bevelX, y: h - 1.5 }, // 3: bottom-right
        { x: bevelX * 0.85, y: h }, // 4: bottom-left
        { x: -3, y: h * 0.52 }, // 5: mid-left
    ];

    const perimeter = polylineLength([...verts, verts[0]]);
    const closedPoly = `M ${verts.map((v) => `${fmt(v.x)} ${fmt(v.y)}`).join(' L ')} Z`;

    if (tailPosition === 'none' || tailStyle === 'none' || tailStyle === 'dots') {
        return {
            fillPath: closedPoly,
            bodyClosedPath: closedPoly,
            bodyArcPath: closedPoly,
            bodyArcLength: perimeter,
            tailLeg1Path: null,
            tailLeg1Length: 0,
            tailLeg2Path: null,
            tailLeg2Length: 0,
            slashLine: null,
            tailMetrics: null,
            tip: null,
        };
    }

    const { halfRoot: rawHalf, tailLength: resolvedLen } = computeTailDimensions(h);
    const halfRoot = tailStyle === 'slash' ? Math.min(4.0, rawHalf * 0.78) : rawHalf;

    // Pick the edge index & parameter t along that clockwise edge
    let edgeIdx: number;
    let tEdge: number;
    if (tailPosition === 'bottom-left') {
        edgeIdx = 3; // bottom-right -> bottom-left
        tEdge = 0.74;
    } else if (tailPosition === 'bottom-right') {
        edgeIdx = 3;
        tEdge = 0.26;
    } else if (tailPosition === 'top-left') {
        edgeIdx = 0; // top-left -> top-right
        tEdge = 0.26;
    } else if (tailPosition === 'top-right') {
        edgeIdx = 0;
        tEdge = 0.74;
    } else if (tailPosition === 'left') {
        edgeIdx = 4; // bottom-left -> mid-left
        tEdge = 0.55;
    } else {
        edgeIdx = 1; // top-right -> mid-right
        tEdge = 0.55;
    }

    const vA = verts[edgeIdx];
    const vB = verts[(edgeIdx + 1) % verts.length];
    const edgeVec = { x: vB.x - vA.x, y: vB.y - vA.y };
    const edgeLen = Math.hypot(edgeVec.x, edgeVec.y) || 1;
    const edgeUnit = { x: edgeVec.x / edgeLen, y: edgeVec.y / edgeLen };
    // Outward normal for clockwise polygon in +y-down screen space is (dy, -dx)
    const normal = { x: edgeUnit.y, y: -edgeUnit.x };

    const safeHalf = Math.min(halfRoot, edgeLen * 0.26);
    const centerDist = Math.max(safeHalf + 4, Math.min(edgeLen - safeHalf - 4, edgeLen * tEdge));
    const base: Point2D = {
        x: vA.x + edgeUnit.x * centerDist,
        y: vA.y + edgeUnit.y * centerDist,
    };
    const pEnd: Point2D = {
        x: base.x - edgeUnit.x * safeHalf,
        y: base.y - edgeUnit.y * safeHalf,
    };
    const pStart: Point2D = {
        x: base.x + edgeUnit.x * safeHalf,
        y: base.y + edgeUnit.y * safeHalf,
    };

    const tail = buildTailGeometry(
        pStart,
        pEnd,
        base,
        normal,
        tailPosition,
        tailStyle,
        resolvedLen,
    );

    const orderedVerts: Point2D[] = [];
    for (let step = 1; step <= verts.length; step += 1) {
        orderedVerts.push(verts[(edgeIdx + step) % verts.length]);
    }
    const bodyArcPath = `M ${fmt(pStart.x)} ${fmt(pStart.y)} ${orderedVerts.map((v) => `L ${fmt(v.x)} ${fmt(v.y)}`).join(' ')} L ${fmt(pEnd.x)} ${fmt(pEnd.y)}`;
    const fillPath = `${bodyArcPath} ${tail.fusedCommands} Z`;

    return {
        fillPath,
        bodyClosedPath: closedPoly,
        bodyArcPath,
        bodyArcLength: Math.max(1, perimeter - safeHalf * 2),
        tailLeg1Path: tail.slashLine ? null : tail.tailLeg1Path,
        tailLeg1Length: tail.slashLine ? 0 : tail.tailLeg1Length,
        tailLeg2Path: tail.slashLine ? null : tail.tailLeg2Path,
        tailLeg2Length: tail.slashLine ? 0 : tail.tailLeg2Length,
        slashLine: tail.slashLine,
        tailMetrics: tail.metrics,
        tip: tail.metrics.tip,
        tailLeg1Points: tail.leg1Points,
        tailLeg2Points: tail.leg2Points,
    };
};

/**
 * Generates an organic hand-inked wobbly oval (fukidesign.com 手書きフキダシ)
 * with subtle deterministic pen-line imperfection and slim fused tail.
 */
export const buildHanddrawnBubbleParts = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailStyle: ResolvedTailStyle = 'curved',
): NormalBubbleParts => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(24, width / 2);
    const ry = Math.max(18, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);
    const segments = 20;

    const getWobbledPt = (angle: number, seedIdx: number): Point2D => {
        const edge = ellipsePoint(cx, cy, rx, ry, angle);
        const norm = ellipseOutwardNormal(rx, ry, angle);
        const jitter = (hash01(seedIdx * 13 + 7) - 0.5) * 3.2;
        return { x: edge.x + norm.x * jitter, y: edge.y + norm.y * jitter };
    };

    if (tailPosition === 'none' || tailStyle === 'none' || tailStyle === 'dots') {
        const pts: Point2D[] = [];
        for (let i = 0; i < segments; i += 1) {
            const a = angleAtArcLength(arcTable, (i / segments) * arcTable.perimeter);
            pts.push(getWobbledPt(a, i));
        }
        const mid0 = {
            x: (pts[segments - 1].x + pts[0].x) / 2,
            y: (pts[segments - 1].y + pts[0].y) / 2,
        };
        const cmds: string[] = [`M ${fmt(mid0.x)} ${fmt(mid0.y)}`];
        for (let i = 0; i < segments; i += 1) {
            const cur = pts[i];
            const next = pts[(i + 1) % segments];
            const mid = { x: (cur.x + next.x) / 2, y: (cur.y + next.y) / 2 };
            cmds.push(`Q ${fmt(cur.x)} ${fmt(cur.y)} ${fmt(mid.x)} ${fmt(mid.y)}`);
        }
        cmds.push('Z');
        const path = cmds.join(' ');
        return {
            fillPath: path,
            bodyClosedPath: path,
            bodyArcPath: path,
            bodyArcLength: arcTable.perimeter,
            tailLeg1Path: null,
            tailLeg1Length: 0,
            tailLeg2Path: null,
            tailLeg2Length: 0,
            slashLine: null,
            tailMetrics: null,
            tip: null,
        };
    }

    const { halfRoot: rawHalf, tailLength: resolvedLen } = computeTailDimensions(height);
    const halfRoot = tailStyle === 'slash' ? Math.min(4.2, rawHalf * 0.78) : rawHalf;

    const theta = TAIL_ANGLES[tailPosition];
    const sCenter = arcLengthAtAngle(arcTable, theta);
    const sStart = sCenter + halfRoot;
    const bodySpan = arcTable.perimeter - halfRoot * 2;

    const aStart = angleAtArcLength(arcTable, sStart);
    const aEnd = angleAtArcLength(arcTable, sCenter - halfRoot);
    const pStart = ellipsePoint(cx, cy, rx, ry, aStart);
    const pEnd = ellipsePoint(cx, cy, rx, ry, aEnd);
    const base = ellipsePoint(cx, cy, rx, ry, theta);
    const normal = ellipseOutwardNormal(rx, ry, theta);

    const interiorCount = 16;
    const ctrlPts: Point2D[] = [];
    for (let i = 1; i <= interiorCount; i += 1) {
        const s = sStart + (i / (interiorCount + 1)) * bodySpan;
        ctrlPts.push(getWobbledPt(angleAtArcLength(arcTable, s), i));
    }

    const cmds: string[] = [`M ${fmt(pStart.x)} ${fmt(pStart.y)}`];
    for (let i = 0; i < ctrlPts.length - 1; i += 1) {
        const c = ctrlPts[i];
        const next = ctrlPts[i + 1];
        const mid = { x: (c.x + next.x) / 2, y: (c.y + next.y) / 2 };
        cmds.push(`Q ${fmt(c.x)} ${fmt(c.y)} ${fmt(mid.x)} ${fmt(mid.y)}`);
    }
    const lastCtrl = ctrlPts[ctrlPts.length - 1];
    cmds.push(`Q ${fmt(lastCtrl.x)} ${fmt(lastCtrl.y)} ${fmt(pEnd.x)} ${fmt(pEnd.y)}`);

    const tail = buildTailGeometry(
        pStart,
        pEnd,
        base,
        normal,
        tailPosition,
        tailStyle,
        resolvedLen,
    );

    const bodyArcPath = cmds.join(' ');
    const fillPath = `${bodyArcPath} ${tail.fusedCommands} Z`;

    const closedHanddrawn = [
        `M ${fmt(cx - rx)} ${fmt(cy)}`,
        `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx + rx)} ${fmt(cy)}`,
        `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx - rx)} ${fmt(cy)}`,
        'Z',
    ].join(' ');

    return {
        fillPath,
        bodyClosedPath: closedHanddrawn,
        bodyArcPath,
        bodyArcLength: Math.max(1, bodySpan),
        tailLeg1Path: tail.slashLine ? null : tail.tailLeg1Path,
        tailLeg1Length: tail.slashLine ? 0 : tail.tailLeg1Length,
        tailLeg2Path: tail.slashLine ? null : tail.tailLeg2Path,
        tailLeg2Length: tail.slashLine ? 0 : tail.tailLeg2Length,
        slashLine: tail.slashLine,
        tailMetrics: tail.metrics,
        tip: tail.metrics.tip,
        tailLeg1Points: tail.leg1Points,
        tailLeg2Points: tail.leg2Points,
    };
};

/**
 * Generates a smooth sinusoidal trembling/worry balloon (fukidesign.com 悩み・ブルブル)
 * with continuous wavy perimeter and sleek squiggly/curved tail.
 */
export const buildWavyBubbleParts = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailStyle: ResolvedTailStyle = 'wavy',
): NormalBubbleParts => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(26, width / 2);
    const ry = Math.max(20, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);
    const waveCount = Math.max(12, Math.min(22, Math.round(arcTable.perimeter / 24)));
    const amp = 3.6;

    const buildWaveSpan = (sFrom: number, spanLen: number, closed: boolean): string => {
        const steps = Math.max(12, Math.round((spanLen / arcTable.perimeter) * waveCount * 2));
        const halfWaves = steps % 2 === 0 ? steps : steps + 1;
        const pts: Point2D[] = [];
        for (let i = 0; i <= halfWaves; i += 1) {
            const t = i / halfWaves;
            const s = sFrom + t * spanLen;
            const a = angleAtArcLength(arcTable, s);
            const edge = ellipsePoint(cx, cy, rx, ry, a);
            const norm = ellipseOutwardNormal(rx, ry, a);
            // Smooth sinusoidal modulation zeroed cleanly at open endpoints so tail joins cleanly
            const endFade = closed
                ? 1
                : Math.sin(t * Math.PI) < 0.25
                  ? Math.sin(t * Math.PI) * 4
                  : 1;
            const offset =
                i === 0 || i === halfWaves ? 0 : (i % 2 === 1 ? amp : -amp * 0.6) * endFade;
            pts.push({ x: edge.x + norm.x * offset, y: edge.y + norm.y * offset });
        }
        const cmds: string[] = [`M ${fmt(pts[0].x)} ${fmt(pts[0].y)}`];
        for (let i = 1; i < pts.length - 1; i += 1) {
            const c = pts[i];
            const next = pts[i + 1];
            const mid = { x: (c.x + next.x) / 2, y: (c.y + next.y) / 2 };
            cmds.push(`Q ${fmt(c.x)} ${fmt(c.y)} ${fmt(mid.x)} ${fmt(mid.y)}`);
        }
        const last = pts[pts.length - 1];
        cmds.push(`L ${fmt(last.x)} ${fmt(last.y)}`);
        if (closed) cmds.push('Z');
        return cmds.join(' ');
    };

    if (tailPosition === 'none' || tailStyle === 'none' || tailStyle === 'dots') {
        const path = buildWaveSpan(0, arcTable.perimeter, true);
        return {
            fillPath: path,
            bodyClosedPath: path,
            bodyArcPath: path,
            bodyArcLength: arcTable.perimeter * 1.08,
            tailLeg1Path: null,
            tailLeg1Length: 0,
            tailLeg2Path: null,
            tailLeg2Length: 0,
            slashLine: null,
            tailMetrics: null,
            tip: null,
        };
    }

    const { halfRoot: rawHalf, tailLength: resolvedLen } = computeTailDimensions(height);
    const halfRoot = tailStyle === 'slash' ? Math.min(4.2, rawHalf * 0.78) : rawHalf;

    const theta = TAIL_ANGLES[tailPosition];
    const sCenter = arcLengthAtAngle(arcTable, theta);
    const sStart = sCenter + halfRoot;
    const bodySpan = arcTable.perimeter - halfRoot * 2;

    const pStart = ellipsePoint(cx, cy, rx, ry, angleAtArcLength(arcTable, sStart));
    const pEnd = ellipsePoint(cx, cy, rx, ry, angleAtArcLength(arcTable, sCenter - halfRoot));
    const base = ellipsePoint(cx, cy, rx, ry, theta);
    const normal = ellipseOutwardNormal(rx, ry, theta);

    const bodyArcPath = buildWaveSpan(sStart, bodySpan, false);
    const tail = buildTailGeometry(
        pStart,
        pEnd,
        base,
        normal,
        tailPosition,
        tailStyle,
        resolvedLen,
    );

    return {
        fillPath: `${bodyArcPath} ${tail.fusedCommands} Z`,
        bodyClosedPath: buildWaveSpan(0, arcTable.perimeter, true),
        bodyArcPath,
        bodyArcLength: Math.max(1, bodySpan * 1.08),
        tailLeg1Path: tail.slashLine ? null : tail.tailLeg1Path,
        tailLeg1Length: tail.slashLine ? 0 : tail.tailLeg1Length,
        tailLeg2Path: tail.slashLine ? null : tail.tailLeg2Path,
        tailLeg2Length: tail.slashLine ? 0 : tail.tailLeg2Length,
        slashLine: tail.slashLine,
        tailMetrics: tail.metrics,
        tip: tail.metrics.tip,
        tailLeg1Points: tail.leg1Points,
        tailLeg2Points: tail.leg2Points,
    };
};

/**
 * Generates spiky manga shout (`'balanced'` = fukidesign.com ギザギザ) or dramatic explosion
 * (`'explosion'` = fukidesign.com 爆発パンク) bursts using true arc-length spacing so every
 * spike stays razor-sharp (zero beveled trapezoids) across all aspect ratios.
 */
export const buildShoutBubbleGeometry = (
    width: number,
    height: number,
    intensity: 'balanced' | 'explosion' = 'balanced',
): ShoutBubbleGeometry => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(36, width / 2);
    const ry = Math.max(24, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    const targetPitch = intensity === 'explosion' ? 28 : 25;
    const rawCount = Math.round(arcTable.perimeter / targetPitch);
    const spikeCount = Math.max(14, Math.min(30, rawCount % 2 === 0 ? rawCount : rawCount + 1));
    const pitch = arcTable.perimeter / spikeCount;

    // Scale spike reach gently with bubble height so compact labels aren't overwhelmed
    const hScale = Math.min(1.15, Math.max(0.82, height / 64));

    const valleys: Point2D[] = [];
    for (let i = 0; i < spikeCount; i += 1) {
        const sValley = i * pitch;
        const aValley = angleAtArcLength(arcTable, sValley);
        const edge = ellipsePoint(cx, cy, rx, ry, aValley);
        const normal = ellipseOutwardNormal(rx, ry, aValley);
        const valleyInset =
            intensity === 'explosion'
                ? 2.2 + hash01(i * 7 + 3) * 2.8
                : 1.8 + hash01(i * 7 + 3) * 1.4;
        valleys.push({
            x: edge.x - normal.x * valleyInset,
            y: edge.y - normal.y * valleyInset,
        });
    }

    const parts: string[] = [];
    const spikes: ShoutBubbleGeometry['spikes'] = [];
    let maxReach = 0;

    for (let i = 0; i < spikeCount; i += 1) {
        const vIn = valleys[i];
        const vOut = valleys[(i + 1) % spikeCount];
        const jitterAmp = intensity === 'explosion' ? 0.14 : 0.08;
        const jitter = (hash01(i * 3 + 1) - 0.5) * jitterAmp;
        const sTip = (i + 0.5 + jitter) * pitch;
        const aTip = angleAtArcLength(arcTable, sTip);
        const edge = ellipsePoint(cx, cy, rx, ry, aTip);
        const normal = ellipseOutwardNormal(rx, ry, aTip);

        const isMajor = i % 2 === 0;
        const baseReach =
            intensity === 'explosion'
                ? (isMajor ? 15.5 : 8.0) + hash01(i * 5 + 2) * (isMajor ? 5.0 : 2.2)
                : (isMajor ? 10.5 : 7.8) + hash01(i * 5 + 2) * (isMajor ? 2.5 : 1.8);
        const spikeReach = baseReach * hScale;
        maxReach = Math.max(maxReach, spikeReach);

        const tip: Point2D = {
            x: edge.x + normal.x * spikeReach,
            y: edge.y + normal.y * spikeReach,
        };

        const curveRatio = intensity === 'explosion' ? 0.16 : 0.13;
        const curvePull = (spikeReach + 3) * curveRatio;
        const cIn: Point2D = {
            x: (vIn.x + tip.x) / 2 - normal.x * curvePull,
            y: (vIn.y + tip.y) / 2 - normal.y * curvePull,
        };
        const cOut: Point2D = {
            x: (tip.x + vOut.x) / 2 - normal.x * curvePull,
            y: (tip.y + vOut.y) / 2 - normal.y * curvePull,
        };

        spikes.push({
            valleyIn: vIn,
            cIn,
            tip,
            cOut,
            valleyOut: vOut,
            reach: spikeReach,
            isMajor,
        });

        if (i === 0) {
            parts.push(`M ${fmt(vIn.x)} ${fmt(vIn.y)}`);
        }
        parts.push(`Q ${fmt(cIn.x)} ${fmt(cIn.y)} ${fmt(tip.x)} ${fmt(tip.y)}`);
        parts.push(`Q ${fmt(cOut.x)} ${fmt(cOut.y)} ${fmt(vOut.x)} ${fmt(vOut.y)}`);
    }

    parts.push('Z');
    return { path: parts.join(' '), maxReach, spikes };
};

export const buildShoutBubblePath = (
    width: number,
    height: number,
    intensity: 'balanced' | 'explosion' = 'balanced',
): string => buildShoutBubbleGeometry(width, height, intensity).path;

/**
 * Generates compact, tucked trailing thought bubbles (calibrated to fukidesign.com)
 * starting cleanly beneath the outer balloon contour.
 */
export const buildThoughtDots = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    outerPadPx = 0,
): ThoughtDot[] => {
    if (tailPosition === 'none') return [];

    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(26, width / 2);
    const ry = Math.max(18, height / 2);

    const theta = THOUGHT_DOT_ANGLES[tailPosition];
    const base = ellipsePoint(cx, cy, rx, ry, theta);
    const normal = ellipseOutwardNormal(rx, ry, theta);
    const pull = THOUGHT_DOT_PULL[tailPosition];

    const dir = normalizeVec(normal.x * 0.2 + pull.x * 0.8, normal.y * 0.2 + pull.y * 0.8);
    // Gentle subtle lateral curve outward toward the speaker without flying far off-center
    const sweepSign =
        tailPosition === 'bottom-left' || tailPosition === 'top-left'
            ? -1
            : tailPosition === 'bottom-right' || tailPosition === 'top-right'
              ? 1
              : 0;
    const lateral = sweepSign !== 0 ? { x: sweepSign, y: 0 } : { x: 0, y: 1 };

    const startX = base.x + normal.x * outerPadPx;
    const startY = base.y + normal.y * outerPadPx;

    // Compact radii & shadow-safe spacing (all 3 dots stay within ~33px of the cloud rim)
    const specs = [
        { step: 10.5, curve: 0.0, r: 4.5 },
        { step: 23.0, curve: 1.6, r: 3.1 },
        { step: 33.2, curve: 3.8, r: 1.9 },
    ];

    return specs.map((s) => ({
        cx: Number((startX + dir.x * s.step + lateral.x * s.curve).toFixed(2)),
        cy: Number((startY + dir.y * s.step + lateral.y * s.curve).toFixed(2)),
        r: s.r,
    }));
};

/**
 * Generates a fluffy manga cloud thought balloon using even half-pitch arc-length spacing
 * (plump rounded 3 & 9 o'clock ends) plus tucked 3-dot trail.
 */
export const buildThoughtBubble = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
): { path: string; dots: ThoughtDot[]; avgSagitta: number } => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(28, width / 2);
    const ry = Math.max(20, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    const rawBumps = Math.round(arcTable.perimeter / 30);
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

    const dots = buildThoughtDots(width, height, tailPosition, avgSagitta + 1.5);
    return { path: parts.join(' '), dots, avgSagitta };
};

/**
 * Generates a spoken fluffy cloud balloon (fukidesign.com モコモコ吹き出し)
 * with a slim spoken tail fused into the cloud outline.
 */
export const buildCloudSpokenBubbleParts = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailStyle: ResolvedTailStyle = 'curved',
): NormalBubbleParts => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(28, width / 2);
    const ry = Math.max(20, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    if (tailPosition === 'none' || tailStyle === 'none' || tailStyle === 'dots') {
        const { path } = buildThoughtBubble(width, height, 'none');
        return {
            fillPath: path,
            bodyClosedPath: path,
            bodyArcPath: path,
            bodyArcLength: arcTable.perimeter * 1.25,
            tailLeg1Path: null,
            tailLeg1Length: 0,
            tailLeg2Path: null,
            tailLeg2Length: 0,
            slashLine: null,
            tailMetrics: null,
            tip: null,
        };
    }

    const { halfRoot: rawHalf, tailLength: resolvedLen } = computeTailDimensions(height);
    const halfRoot = tailStyle === 'slash' ? Math.min(4.2, rawHalf * 0.78) : rawHalf;

    const theta = TAIL_ANGLES[tailPosition];
    const sCenter = arcLengthAtAngle(arcTable, theta);
    const sStart = sCenter + halfRoot;
    const bodySpan = arcTable.perimeter - halfRoot * 2;
    const puffCount = Math.max(9, Math.min(18, Math.round(bodySpan / 30)));
    const puffStep = bodySpan / puffCount;

    const anchors: Point2D[] = [];
    for (let i = 0; i <= puffCount; i += 1) {
        const a = angleAtArcLength(arcTable, sStart + i * puffStep);
        const edge = ellipsePoint(cx, cy, rx, ry, a);
        const norm = ellipseOutwardNormal(rx, ry, a);
        const wobble = i === 0 || i === puffCount ? 0 : (hash01(i * 11 + 4) - 0.5) * 2.0;
        anchors.push({ x: edge.x + norm.x * wobble, y: edge.y + norm.y * wobble });
    }

    const pStart = anchors[0];
    const pEnd = anchors[anchors.length - 1];
    const base = ellipsePoint(cx, cy, rx, ry, theta);
    const normal = ellipseOutwardNormal(rx, ry, theta);

    const arcCmds: string[] = [`M ${fmt(pStart.x)} ${fmt(pStart.y)}`];
    for (let i = 0; i < anchors.length - 1; i += 1) {
        const p1 = anchors[i];
        const p2 = anchors[i + 1];
        const chord = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const r = Math.max(chord * 0.58, 10);
        arcCmds.push(`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(p2.x)} ${fmt(p2.y)}`);
    }

    const bodyArcPath = arcCmds.join(' ');
    const tail = buildTailGeometry(
        pStart,
        pEnd,
        base,
        normal,
        tailPosition,
        tailStyle,
        resolvedLen,
    );

    return {
        fillPath: `${bodyArcPath} ${tail.fusedCommands} Z`,
        bodyClosedPath: buildThoughtBubble(width, height, 'none').path,
        bodyArcPath,
        bodyArcLength: Math.max(1, bodySpan * 1.25),
        tailLeg1Path: tail.slashLine ? null : tail.tailLeg1Path,
        tailLeg1Length: tail.slashLine ? 0 : tail.tailLeg1Length,
        tailLeg2Path: tail.slashLine ? null : tail.tailLeg2Path,
        tailLeg2Length: tail.slashLine ? 0 : tail.tailLeg2Length,
        slashLine: tail.slashLine,
        tailMetrics: tail.metrics,
        tip: tail.metrics.tip,
        tailLeg1Points: tail.leg1Points,
        tailLeg2Points: tail.leg2Points,
    };
};

/**
 * Generates an iconic Japanese manga "gejigeji" / flash inner-voice halo
 * (fukidesign.com 心の声フキダシ) — dense fine radiating ink strokes around a white oval.
 */
export const buildFlashBubbleGeometry = (width: number, height: number): FlashBubbleGeometry => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(30, width / 2);
    const ry = Math.max(22, height / 2);
    const arcTable = buildEllipseArcTable(rx, ry);

    const corePath = [
        `M ${fmt(cx - rx)} ${fmt(cy)}`,
        `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx + rx)} ${fmt(cy)}`,
        `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx - rx)} ${fmt(cy)}`,
        'Z',
    ].join(' ');

    const rayCount = Math.max(76, Math.min(140, Math.round(arcTable.perimeter / 4.2)));
    const rays: LineSegment[] = [];

    for (let i = 0; i < rayCount; i += 1) {
        const s = ((i + (hash01(i * 3 + 1) - 0.5) * 0.35) / rayCount) * arcTable.perimeter;
        const a = angleAtArcLength(arcTable, s);
        const edge = ellipsePoint(cx, cy, rx, ry, a);
        const norm = ellipseOutwardNormal(rx, ry, a);

        const innerOverlap = 2.5 + hash01(i * 5 + 2) * 3.5;
        const outerLen = 8.0 + hash01(i * 7 + 3) * 8.5;
        const strokeW = 0.8 + hash01(i * 11 + 5) * 0.9;

        rays.push({
            x1: Number((edge.x - norm.x * innerOverlap).toFixed(2)),
            y1: Number((edge.y - norm.y * innerOverlap).toFixed(2)),
            x2: Number((edge.x + norm.x * outerLen).toFixed(2)),
            y2: Number((edge.y + norm.y * outerLen).toFixed(2)),
            width: Number(strokeW.toFixed(2)),
        });
    }

    return { corePath, rays };
};

/**
 * Generates a minimalist underline speech balloon (fukidesign.com 下線フキダシ)
 * with a crisp V-notch pointing toward the speaker.
 */
export const buildUnderlineBubble = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
): UnderlineBubbleGeometry => {
    const w = Math.max(56, width);
    const h = Math.max(32, height);
    const isTop = tailPosition === 'top-left' || tailPosition === 'top-right';
    const yLine = isTop ? 2 : h - 2;
    const notchDir = isTop ? -1 : 1;
    const notchHalf = 6.5;
    const notchDepth = 11.5;

    let path: string;
    if (tailPosition === 'none') {
        path = `M 2 ${fmt(yLine)} L ${fmt(w - 2)} ${fmt(yLine)}`;
    } else {
        const isRight =
            tailPosition === 'bottom-right' ||
            tailPosition === 'top-right' ||
            tailPosition === 'right';
        const anchorX = isRight
            ? Math.max(notchHalf + 16, w * 0.74)
            : Math.min(w - notchHalf - 16, w * 0.26);
        const tipX = anchorX + (isRight ? 3.5 : -3.5);
        path = [
            `M 2 ${fmt(yLine)}`,
            `L ${fmt(anchorX - notchHalf)} ${fmt(yLine)}`,
            `L ${fmt(tipX)} ${fmt(yLine + notchDir * notchDepth)}`,
            `L ${fmt(anchorX + notchHalf)} ${fmt(yLine)}`,
            `L ${fmt(w - 2)} ${fmt(yLine)}`,
        ].join(' ');
    }

    const fillPath = `M 2 2 L ${fmt(w - 2)} 2 L ${fmt(w - 2)} ${fmt(h - 2)} L 2 ${fmt(h - 2)} Z`;
    return { path, fillPath };
};

/**
 * Generates an upbeat cheerful pop balloon (fukidesign.com 陽キャ・キャピキャピ)
 * combining a soft rounded balloon with radiating joy accent ticks.
 */
export const buildCheerfulBubble = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailStyle: ResolvedTailStyle = 'curved',
): CheerfulBubbleGeometry => {
    const parts = buildNormalBubbleParts(width, height, tailPosition, undefined, tailStyle);
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(24, width / 2);
    const ry = Math.max(18, height / 2);

    // 3 joyful radiating ticks on top-left and 3 on top-right
    const tickAnglesDeg = [-156, -142, -128, -52, -38, -24];
    const accents: LineSegment[] = tickAnglesDeg.map((deg, idx) => {
        const a = (deg * Math.PI) / 180;
        const edge = ellipsePoint(cx, cy, rx, ry, a);
        const norm = ellipseOutwardNormal(rx, ry, a);
        const startGap = 5.5;
        const len = idx % 3 === 1 ? 11.5 : 8.0;
        return {
            x1: Number((edge.x + norm.x * startGap).toFixed(2)),
            y1: Number((edge.y + norm.y * startGap).toFixed(2)),
            x2: Number((edge.x + norm.x * (startGap + len)).toFixed(2)),
            y2: Number((edge.y + norm.y * (startGap + len)).toFixed(2)),
        };
    });

    return { parts, accents };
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
    const gap = Math.min(targetGap, (safeLen * 0.4) / Math.max(1, n - 1));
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
