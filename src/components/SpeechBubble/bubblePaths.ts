export type BubbleTailPosition =
    'bottom-left' | 'bottom-right' | 'top-left' | 'top-right' | 'left' | 'right' | 'none';

export interface ThoughtDot {
    cx: number;
    cy: number;
    r: number;
}

const TAIL_ANGLES: Record<Exclude<BubbleTailPosition, 'none'>, number> = {
    'bottom-left': (122 * Math.PI) / 180,
    'bottom-right': (58 * Math.PI) / 180,
    'top-left': (-122 * Math.PI) / 180,
    'top-right': (-58 * Math.PI) / 180,
    left: Math.PI,
    right: 0,
};

const fmt = (n: number): string => Number(n.toFixed(2)).toString();

/**
 * Deterministic lightweight pseudo-random in [0, 1) so SVG paths are identical
 * across SSR and client renders without hydration mismatches.
 */
const hash01 = (seed: number): number => {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
};

/**
 * Generates a single continuous closed SVG path for a classic manga oval balloon
 * with a curved pointed tail seamlessly fused into the outline (zero seam or step).
 */
export const buildNormalBubblePath = (
    width: number,
    height: number,
    tailPosition: BubbleTailPosition,
    tailLength = 22,
): string => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(20, width / 2);
    const ry = Math.max(16, height / 2);

    if (tailPosition === 'none') {
        return [
            `M ${fmt(cx - rx)} ${fmt(cy)}`,
            `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx + rx)} ${fmt(cy)}`,
            `A ${fmt(rx)} ${fmt(ry)} 0 1 0 ${fmt(cx - rx)} ${fmt(cy)}`,
            'Z',
        ].join(' ');
    }

    const theta = TAIL_ANGLES[tailPosition];
    // Angular half-width of the tail opening on the ellipse perimeter
    const spread = Math.min(0.24, Math.max(0.14, 15 / Math.max(rx, ry)));
    const a1 = theta - spread;
    const a2 = theta + spread;

    const x1 = cx + rx * Math.cos(a1);
    const y1 = cy + ry * Math.sin(a1);
    const x2 = cx + rx * Math.cos(a2);
    const y2 = cy + ry * Math.sin(a2);

    // Outward normal at theta with a slight manga-style curve sweep toward the corner
    const baseX = cx + rx * Math.cos(theta);
    const baseY = cy + ry * Math.sin(theta);
    const nx = Math.cos(theta) / rx;
    const ny = Math.sin(theta) / ry;
    const nLen = Math.hypot(nx, ny) || 1;
    const ux = nx / nLen;
    const uy = ny / nLen;

    // Subtle sideways flick on the tail tip so it feels hand-drawn rather than a rigid triangle
    const flickSign = tailPosition.includes('left') || tailPosition === 'left' ? -1 : 1;
    const tx = -uy * flickSign;
    const ty = ux * flickSign;

    const tipX = baseX + ux * tailLength + tx * (tailLength * 0.28);
    const tipY = baseY + uy * tailLength + ty * (tailLength * 0.28);

    // Curved control points give the tail a natural manga hook
    const c1x = x1 + ux * (tailLength * 0.42) + tx * (tailLength * 0.05);
    const c1y = y1 + uy * (tailLength * 0.42) + ty * (tailLength * 0.05);
    const c2x = x2 + ux * (tailLength * 0.48) + tx * (tailLength * 0.16);
    const c2y = y2 + uy * (tailLength * 0.48) + ty * (tailLength * 0.16);

    // Sweep clockwise from (x2, y2) all the way around the long ellipse arc to (x1, y1),
    // then out to the tip and back to (x2, y2) as one continuous contour.
    return [
        `M ${fmt(x2)} ${fmt(y2)}`,
        `A ${fmt(rx)} ${fmt(ry)} 0 1 1 ${fmt(x1)} ${fmt(y1)}`,
        `Q ${fmt(c1x)} ${fmt(c1y)} ${fmt(tipX)} ${fmt(tipY)}`,
        `Q ${fmt(c2x)} ${fmt(c2y)} ${fmt(x2)} ${fmt(y2)}`,
        'Z',
    ].join(' ');
};

/**
 * Generates an authentic spiky manga shout burst ("uni-flash" style) in true pixel
 * coordinates with inward-curving concave Bézier valleys and rhythmic large/small spikes.
 */
export const buildShoutBubblePath = (width: number, height: number): string => {
    const cx = width / 2;
    const cy = height / 2;
    const rx = Math.max(36, width / 2);
    const ry = Math.max(24, height / 2);

    // Approximate perimeter to choose an even spike count that never stretches thin
    const perimeter = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const rawCount = Math.round(perimeter / 26);
    const spikeCount = Math.max(14, Math.min(28, rawCount % 2 === 0 ? rawCount : rawCount + 1));

    const parts: string[] = [];

    for (let i = 0; i < spikeCount; i += 1) {
        const aValley = (i / spikeCount) * Math.PI * 2;
        const aNextValley = ((i + 1) / spikeCount) * Math.PI * 2;
        const jitterAngle = (hash01(i * 3 + 1) - 0.5) * (Math.PI / spikeCount) * 0.35;
        const aTip = (aValley + aNextValley) / 2 + jitterAngle;

        // Rhythmic alternating major & minor spikes like hand-inked manga shout bursts
        const isMajor = i % 2 === 0;
        const spikeReach = (isMajor ? 18 : 11) + hash01(i * 5 + 2) * (isMajor ? 9 : 5);
        const valleyDip = 0.88 + hash01(i * 7 + 3) * 0.08;

        const vx = cx + rx * valleyDip * Math.cos(aValley);
        const vy = cy + ry * valleyDip * Math.sin(aValley);

        const nextDip = 0.88 + hash01(((i + 1) % spikeCount) * 7 + 3) * 0.08;
        const nvx = cx + rx * nextDip * Math.cos(aNextValley);
        const nvy = cy + ry * nextDip * Math.sin(aNextValley);

        // Extend tip along true outward pixel distance so horizontal & vertical spikes stay sharp
        const dirX = Math.cos(aTip);
        const dirY = Math.sin(aTip);
        const edgeX = cx + rx * dirX;
        const edgeY = cy + ry * dirY;
        const tipX = edgeX + dirX * spikeReach;
        const tipY = edgeY + dirY * spikeReach;

        // Pull control points slightly inward toward the center for concave manga spike curves
        const cInX = (vx + tipX) / 2 + (cx - (vx + tipX) / 2) * 0.14;
        const cInY = (vy + tipY) / 2 + (cy - (vy + tipY) / 2) * 0.14;
        const cOutX = (tipX + nvx) / 2 + (cx - (tipX + nvx) / 2) * 0.14;
        const cOutY = (tipY + nvy) / 2 + (cy - (tipY + nvy) / 2) * 0.14;

        if (i === 0) {
            parts.push(`M ${fmt(vx)} ${fmt(vy)}`);
        }
        parts.push(`Q ${fmt(cInX)} ${fmt(cInY)} ${fmt(tipX)} ${fmt(tipY)}`);
        parts.push(`Q ${fmt(cOutX)} ${fmt(cOutY)} ${fmt(nvx)} ${fmt(nvy)}`);
    }

    parts.push('Z');
    return parts.join(' ');
};

/**
 * Generates a fluffy manga cloud thought balloon in true pixel coordinates so every
 * cloud puff stays naturally round regardless of aspect ratio, plus trailing thought bubbles.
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

    const perimeter = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
    const bumpCount = Math.max(10, Math.min(20, Math.round(perimeter / 34)));

    const points: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < bumpCount; i += 1) {
        const a = (i / bumpCount) * Math.PI * 2;
        const wobble = 0.94 + hash01(i * 11 + 4) * 0.12;
        points.push({
            x: cx + rx * wobble * Math.cos(a),
            y: cy + ry * wobble * Math.sin(a),
        });
    }

    const parts: string[] = [`M ${fmt(points[0].x)} ${fmt(points[0].y)}`];
    for (let i = 0; i < bumpCount; i += 1) {
        const p1 = points[i];
        const p2 = points[(i + 1) % bumpCount];
        const chord = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        // Outward-bulging puffy cloud arc proportional to chord length (always circular, never squashed)
        const r = Math.max(chord * 0.62, 10);
        parts.push(`A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(p2.x)} ${fmt(p2.y)}`);
    }
    parts.push('Z');

    const dots: ThoughtDot[] = [];
    if (tailPosition !== 'none') {
        const theta = TAIL_ANGLES[tailPosition];
        const baseX = cx + rx * Math.cos(theta);
        const baseY = cy + ry * Math.sin(theta);
        const nx = Math.cos(theta) / rx;
        const ny = Math.sin(theta) / ry;
        const nLen = Math.hypot(nx, ny) || 1;
        const ux = nx / nLen;
        const uy = ny / nLen;
        const flickSign = tailPosition.includes('left') || tailPosition === 'left' ? -1 : 1;
        const tx = -uy * flickSign;
        const ty = ux * flickSign;

        const specs = [
            { dist: 19, shift: 1, r: 6.2 },
            { dist: 32, shift: 5, r: 4.3 },
            { dist: 42, shift: 10, r: 2.7 },
        ];
        for (const s of specs) {
            dots.push({
                cx: Number((baseX + ux * s.dist + tx * s.shift).toFixed(2)),
                cy: Number((baseY + uy * s.dist + ty * s.shift).toFixed(2)),
                r: s.r,
            });
        }
    }

    return { path: parts.join(' '), dots };
};
