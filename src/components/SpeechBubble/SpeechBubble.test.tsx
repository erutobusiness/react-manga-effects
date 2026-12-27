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

    it('renders SVG burst for shout and cloud + trail dots for thought', () => {
        const { container: shout } = render(<SpeechBubble variant="shout">WHAT?!</SpeechBubble>);
        expect(shout.querySelector('polygon')).not.toBeNull();

        const { container: thought } = render(
            <SpeechBubble variant="thought" tailPosition="bottom-left">
                Hmm...
            </SpeechBubble>,
        );
        expect(thought.querySelector('path')).not.toBeNull();
    });

    it('supports vertical Japanese lettering mode and hides tail when tailPosition is none', () => {
        const { container } = render(
            <SpeechBubble writingMode="vertical" tailPosition="none" animate="pop">
                まてっ！
            </SpeechBubble>,
        );
        const root = container.firstElementChild as HTMLElement;
        expect(root.getAttribute('data-writing-mode')).toBe('vertical');
        expect(container.querySelector('svg')).toBeNull();
    });
});
