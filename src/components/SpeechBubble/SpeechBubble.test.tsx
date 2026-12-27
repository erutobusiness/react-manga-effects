import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { SpeechBubble, type SpeechBubbleVariant } from './SpeechBubble';

afterEach(cleanup);

const VARIANTS: SpeechBubbleVariant[] = ['normal', 'shout', 'thought', 'whisper', 'narration'];

describe('SpeechBubble', () => {
    it.each(VARIANTS)('renders dialogue content for variant=%s', (variant) => {
        const { container, getByText } = render(
            <SpeechBubble variant={variant} tailPosition="bottom-right">
                いくぞ!!
            </SpeechBubble>,
        );
        expect(getByText('いくぞ!!')).toBeInTheDocument();
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-variant')).toBe(variant);
        expect(root.getAttribute('data-tail')).toBe('bottom-right');
    });

    it('renders unified SVG path for shout and cloud + 3 trail circles for thought', () => {
        const { container: shout } = render(<SpeechBubble variant="shout">WHAT?!</SpeechBubble>);
        expect(shout.querySelector('path')).not.toBeNull();

        const { container: thought } = render(
            <SpeechBubble variant="thought" tailPosition="bottom-left">
                Hmm...
            </SpeechBubble>,
        );
        expect(thought.querySelector('path')).not.toBeNull();
        expect(thought.querySelectorAll('circle').length).toBeGreaterThanOrEqual(3);
    });

    it('supports vertical Japanese lettering mode and renders closed oval without tail when tailPosition is none', () => {
        const { container } = render(
            <SpeechBubble writingMode="vertical" tailPosition="none" animate="pop">
                まてっ！
            </SpeechBubble>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-writing-mode')).toBe('vertical');
        const path = container.querySelector('svg path');
        expect(path?.getAttribute('d')).toContain('A ');
        expect(path?.getAttribute('d')).not.toContain('Q ');
    });
});
