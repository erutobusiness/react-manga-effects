import { Point } from '../../../types';
import { Line, SpeedLinesConfig } from '../types';

// Helper to find intersection with screen bounds
const getDistanceToEdge = (center: Point, angle: number, width: number, height: number): number => {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    let tMin = Infinity;

    if (Math.abs(dx) > 0.0001) {
        if (dx > 0) {
            const t = (width - center.x) / dx;
            if (t >= 0) tMin = Math.min(tMin, t);
        } else {
            const t = (0 - center.x) / dx;
            if (t >= 0) tMin = Math.min(tMin, t);
        }
    }

    if (Math.abs(dy) > 0.0001) {
        if (dy > 0) {
            const t = (height - center.y) / dy;
            if (t >= 0) tMin = Math.min(tMin, t);
        } else {
            const t = (0 - center.y) / dy;
            if (t >= 0) tMin = Math.min(tMin, t);
        }
    }

    return tMin === Infinity ? 0 : tMin;
};

export const generateLines = (config: SpeedLinesConfig): Line[] => {
    const count = Math.max(0, config.lineCount);
    const step = count > 0 ? (Math.PI * 2) / count : 0;
    const accents = config.accentColors?.filter(Boolean) ?? [];

    return Array.from({ length: count }, (_, idx) => {
        // Stratified angular distribution with jitter avoids ugly bald gaps around the ring
        const rawAngle = idx * step + (Math.random() - 0.5) * step * 0.85;
        const angle = ((rawAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

        // 3-tier manga ink line weight distribution: crisp hairlines + medium + bold impact wedges
        const tier = Math.random();
        const width =
            tier < 0.58
                ? 1.2 + Math.random() * 1.8
                : tier < 0.86
                  ? 3.4 + Math.random() * 3.4
                  : 7.5 + Math.random() * 6.5;

        const baseLength =
            (config.minLength + Math.random() * (config.maxLength - config.minLength)) / 100;

        // Pick an accent color on ~28% of lines when accentColors are provided
        const lineColor =
            accents.length > 0 && Math.random() < 0.28
                ? accents[Math.floor(Math.random() * accents.length)]
                : undefined;

        return {
            angle,
            length: baseLength,
            width,
            opacity: tier >= 0.86 ? 0.85 + Math.random() * 0.15 : 0.62 + Math.random() * 0.38,
            color: lineColor,
        };
    });
};

export const drawLine = (
    ctx: CanvasRenderingContext2D,
    line: Line,
    center: Point,
    maxRadius: number,
    innerRadiusPct: number,
    color: string,
    width: number,
    height: number,
): void => {
    const innerRadius = maxRadius * (innerRadiusPct / 100);
    const opacity = line.opacity;
    const distToEdge = getDistanceToEdge(center, line.angle, width, height);
    const startDist = distToEdge + 2;

    let targetEndDist = startDist - startDist * line.length;
    if (targetEndDist < innerRadius) {
        targetEndDist = innerRadius;
    }
    if (targetEndDist >= startDist) return;

    const cos = Math.cos(line.angle);
    const sin = Math.sin(line.angle);

    const xStart = center.x + cos * startDist;
    const yStart = center.y + sin * startDist;
    const xEnd = center.x + cos * targetEndDist;
    const yEnd = center.y + sin * targetEndDist;

    const px = -sin;
    const py = cos;
    const halfWidth = line.width / 2;

    ctx.beginPath();
    ctx.moveTo(xStart + px * halfWidth, yStart + py * halfWidth);
    ctx.lineTo(xStart - px * halfWidth, yStart - py * halfWidth);
    ctx.lineTo(xEnd, yEnd);
    ctx.closePath();

    ctx.fillStyle = line.color ?? color;
    ctx.globalAlpha = opacity;
    ctx.fill();
    ctx.globalAlpha = 1.0;
};
