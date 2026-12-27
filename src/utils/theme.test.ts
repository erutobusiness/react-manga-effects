import { describe, it, expect } from 'vitest';
import { resolveCssColor } from './theme';

describe('resolveCssColor', () => {
    it('returns literal CSS colors untouched', () => {
        expect(resolveCssColor('#111111', null)).toBe('#111111');
        expect(resolveCssColor('rgba(0, 0, 0, 0.6)', null)).toBe('rgba(0, 0, 0, 0.6)');
    });

    it('falls back to the CSS var default when no computed value is defined', () => {
        const el = document.createElement('div');
        expect(resolveCssColor('var(--manga-ink, #111111)', el)).toBe('#111111');
    });

    it('resolves CSS custom properties from an element ancestor in the DOM', () => {
        const root = document.createElement('div');
        root.style.setProperty('--manga-ink', '#be123c');
        const child = document.createElement('div');
        root.appendChild(child);
        document.body.appendChild(root);

        try {
            expect(resolveCssColor('var(--manga-ink, #111111)', child)).toBe('#be123c');
        } finally {
            root.remove();
        }
    });
});
