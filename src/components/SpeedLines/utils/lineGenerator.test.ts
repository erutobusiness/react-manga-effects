import { describe, it, expect, vi } from 'vitest';
import { generateLines, drawLine } from './lineGenerator';

describe('SpeedLines lineGenerator', () => {
    it('generates the requested number of lines within configured length bounds', () => {
        const lines = generateLines({ lineCount: 40, minLength: 20, maxLength: 50 });
        expect(lines).toHaveLength(40);
        for (const line of lines) {
            expect(line.angle).toBeGreaterThanOrEqual(0);
            expect(line.angle).toBeLessThan(Math.PI * 2);
            expect(line.length).toBeGreaterThanOrEqual(0.2);
            expect(line.length).toBeLessThanOrEqual(0.5);
            expect(line.width).toBeGreaterThanOrEqual(1.2);
            expect(line.opacity).toBeGreaterThanOrEqual(0.6);
        }
    });

    it('draws a triangular tapered line onto the 2D context', () => {
        const ctx = {
            beginPath: vi.fn(),
            moveTo: vi.fn(),
            lineTo: vi.fn(),
            closePath: vi.fn(),
            fill: vi.fn(),
            fillStyle: '',
            globalAlpha: 1,
        } as unknown as CanvasRenderingContext2D;

        drawLine(
            ctx,
            { angle: 0, length: 0.5, width: 6, opacity: 0.8 },
            { x: 100, y: 100 },
            141.4,
            10,
            'rgba(0,0,0,0.8)',
            200,
            200,
        );

        expect(ctx.beginPath).toHaveBeenCalledTimes(1);
        expect(ctx.moveTo).toHaveBeenCalledTimes(1);
        expect(ctx.lineTo).toHaveBeenCalledTimes(2);
        expect(ctx.closePath).toHaveBeenCalledTimes(1);
        expect(ctx.fill).toHaveBeenCalledTimes(1);
        expect(ctx.fillStyle).toBe('rgba(0,0,0,0.8)');
        expect(ctx.globalAlpha).toBe(1);
    });

    it('skips drawing when innerRadius covers the entire ray length', () => {
        const ctx = {
            beginPath: vi.fn(),
            moveTo: vi.fn(),
            lineTo: vi.fn(),
            closePath: vi.fn(),
            fill: vi.fn(),
            fillStyle: '',
            globalAlpha: 1,
        } as unknown as CanvasRenderingContext2D;

        drawLine(
            ctx,
            { angle: 0, length: 0.5, width: 6, opacity: 0.8 },
            { x: 100, y: 100 },
            200,
            100,
            '#000',
            200,
            200,
        );

        expect(ctx.fill).not.toHaveBeenCalled();
    });
});
