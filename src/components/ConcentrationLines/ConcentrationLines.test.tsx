import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { ConcentrationLines } from './ConcentrationLines';

afterEach(cleanup);

describe('ConcentrationLines', () => {
    it('renders a canvas wrapper with concentration-lines class for every preset', () => {
        for (const preset of ['subtle', 'intense', 'darkened', 'anime'] as const) {
            const { container, unmount } = render(<ConcentrationLines preset={preset} />);
            const root = container.firstElementChild as HTMLElement;
            expect(root.className).toContain('concentration-lines');
            expect(root.className).toContain('speed-lines-container');
            expect(container.querySelector('canvas')).not.toBeNull();
            unmount();
        }
    });

    it('applies radial vignette for darkened preset and allows disabling it', () => {
        const { container: dark } = render(<ConcentrationLines preset="darkened" />);
        expect((dark.firstElementChild as HTMLElement).style.background).toContain(
            'radial-gradient',
        );

        const { container: noVignette } = render(
            <ConcentrationLines preset="darkened" vignette={false} />,
        );
        expect((noVignette.firstElementChild as HTMLElement).style.background).toBe('');
    });
});
