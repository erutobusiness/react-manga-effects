import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import {
    SpeechBubble,
    type SpeechBubbleShadowStyle,
    type SpeechBubbleTailStyle,
    type SpeechBubbleVariant,
} from './SpeechBubble';

afterEach(cleanup);

const ALL_VARIANTS: SpeechBubbleVariant[] = [
    'normal',
    'rounded',
    'rect',
    'polygon',
    'cloud',
    'thought',
    'shout',
    'explosion',
    'flash',
    'whisper',
    'wavy',
    'handdrawn',
    'underline',
    'cheerful',
    'narration',
];

describe('SpeechBubble', () => {
    it.each(ALL_VARIANTS)('renders dialogue content for variant=%s', (variant) => {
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

    it('renders unified SVG path for shout/explosion, bristle rays for flash, and 3 trail circles for thought', () => {
        const { container: shout } = render(<SpeechBubble variant="shout">WHAT?!</SpeechBubble>);
        expect(shout.querySelector('path')).not.toBeNull();

        const { container: exp } = render(<SpeechBubble variant="explosion">BOOM!!</SpeechBubble>);
        expect(exp.querySelector('path')).not.toBeNull();

        const { container: flash } = render(<SpeechBubble variant="flash">はっ…！</SpeechBubble>);
        expect(flash.querySelectorAll('line').length).toBeGreaterThanOrEqual(76);

        const { container: thought } = render(
            <SpeechBubble variant="thought" tailPosition="bottom-left">
                Hmm...
            </SpeechBubble>,
        );
        expect(thought.querySelector('path')).not.toBeNull();
        expect(thought.querySelectorAll('circle').length).toBeGreaterThanOrEqual(3);
    });

    it('defaults to crisp flat Japanese manga ink (shadow=false) and supports all shadowStyle modes plus doubleBorder', () => {
        const { container: defaultFlat } = render(
            <SpeechBubble variant="normal">影なしデフォルト</SpeechBubble>,
        );
        expect(defaultFlat.firstElementChild?.getAttribute('data-shadow')).toBe('none');

        const { container: withSolid } = render(
            <SpeechBubble variant="normal" shadow>
                黒ベタ影
            </SpeechBubble>,
        );
        expect(withSolid.firstElementChild?.getAttribute('data-shadow')).toBe('solid');

        const styles: SpeechBubbleShadowStyle[] = ['solid', 'hatched', 'offset-fill'];
        for (const shadowStyle of styles) {
            const { container } = render(
                <SpeechBubble variant="rounded" shadow shadowStyle={shadowStyle} doubleBorder>
                    {shadowStyle}
                </SpeechBubble>,
            );
            expect(container.firstElementChild?.getAttribute('data-shadow')).toBe(shadowStyle);
            if (shadowStyle === 'hatched') {
                expect(container.querySelector('pattern')).not.toBeNull();
            }
        }
    });

    it('supports composable tailStyle modifiers on balloon shapes', () => {
        const tailStyles: SpeechBubbleTailStyle[] = [
            'curved',
            'straight',
            'slash',
            'lightning',
            'wavy',
            'dots',
            'none',
        ];
        for (const tailStyle of tailStyles) {
            const { container } = render(
                <SpeechBubble variant="normal" tailStyle={tailStyle}>
                    {tailStyle}
                </SpeechBubble>,
            );
            expect(container.firstElementChild?.getAttribute('data-tail-style')).toBe(tailStyle);
            if (tailStyle === 'slash') {
                expect(container.querySelector('line')).not.toBeNull();
            }
            if (tailStyle === 'dots') {
                expect(container.querySelectorAll('circle').length).toBeGreaterThanOrEqual(3);
            }
        }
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
