import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { LinearSpeedLines } from './LinearSpeedLines';

afterEach(cleanup);

describe('LinearSpeedLines', () => {
    it('renders a canvas container with direction metadata', () => {
        const { container } = render(<LinearSpeedLines direction="vertical" />);
        const root = container.firstElementChild as HTMLElement;
        expect(root.className).toContain('linear-speed-lines-container');
        expect(root.getAttribute('data-direction')).toBe('vertical');
        expect(root.getAttribute('aria-hidden')).toBe('true');
        expect(container.querySelector('canvas')).not.toBeNull();
    });

    it('preserves caller className and inline style', () => {
        const { container } = render(
            <LinearSpeedLines className="dash-lines" style={{ opacity: 0.4 }} animated={false} />,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.className).toContain('dash-lines');
        expect(root.style.opacity).toBe('0.4');
    });

    it('handles out-of-range props and custom angles cleanly', () => {
        expect(() =>
            render(
                <LinearSpeedLines
                    angle={-25}
                    lineCount={-5}
                    minLength={80}
                    maxLength={10}
                    speed={-1}
                    reverse
                />,
            ),
        ).not.toThrow();
    });
});
