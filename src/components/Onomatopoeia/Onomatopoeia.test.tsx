import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { Onomatopoeia, type OnomatopoeiaVariant } from './Onomatopoeia';

afterEach(cleanup);

const VARIANTS: OnomatopoeiaVariant[] = ['impact', 'rumble', 'brake', 'bounce', 'pulse', 'float'];

describe('Onomatopoeia', () => {
    it('renders text prop and supports children fallback', () => {
        const { getByText, rerender } = render(<Onomatopoeia text="ドン!!" />);
        expect(getByText('ドン!!')).toBeInTheDocument();

        rerender(<Onomatopoeia>ゴゴゴゴ</Onomatopoeia>);
        expect(getByText('ゴゴゴゴ')).toBeInTheDocument();
    });

    it.each(VARIANTS)('applies variant=%s metadata and styling', (variant) => {
        const { container } = render(
            <Onomatopoeia text="BAM!" variant={variant} intensity="high" />,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-variant')).toBe(variant);
        const inner = root.firstElementChild as HTMLElement;
        expect(inner.style.getPropertyValue('--ono-scale')).toBe('1.55');
    });

    it('supports vertical writing mode and custom rotation angle', () => {
        const { container } = render(
            <Onomatopoeia
                text="ゴゴゴ"
                variant="rumble"
                writingMode="vertical"
                angle={12}
                loop={false}
            />,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-writing-mode')).toBe('vertical');
        expect(root.style.transform).toBe('rotate(12deg)');
        const inner = root.firstElementChild as HTMLElement;
        expect(inner.style.getPropertyValue('--ono-iterations')).toBe('1');
    });
});
