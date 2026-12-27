import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { ScreenTone, type ScreenTonePattern } from './ScreenTone';

afterEach(cleanup);

const PATTERNS: ScreenTonePattern[] = ['dots', 'lines', 'hatching', 'noise'];

describe('ScreenTone', () => {
    it.each(PATTERNS)('renders an SVG tone layer for pattern=%s', (pattern) => {
        const { container } = render(
            <ScreenTone pattern={pattern} density={50} color="#111111">
                <p>Manga Panel</p>
            </ScreenTone>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-pattern')).toBe(pattern);
        expect(container.querySelector('svg')).not.toBeNull();
        expect(container.textContent).toContain('Manga Panel');
    });

    it('enables sweep reveal animation when animate is true', () => {
        const { container } = render(<ScreenTone animate density={120} opacity={2} />);
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-animated')).toBe('true');
        const svg = container.querySelector('svg') as SVGSVGElement;
        expect(svg.style.opacity).toBe('1');
    });

    it('composites noise pattern with SourceGraphic so color prop tints the grain', () => {
        const { container } = render(<ScreenTone pattern="noise" color="#ef4444" density={70} />);
        const composite = container.querySelector('feComposite');
        const rect = container.querySelector('rect');
        expect(composite?.getAttribute('in')).toBe('SourceGraphic');
        expect(composite?.getAttribute('operator')).toBe('in');
        expect(rect?.getAttribute('fill')).toBe('#ef4444');
    });
});
