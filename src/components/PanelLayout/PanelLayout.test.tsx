import { render, cleanup } from '@testing-library/react';
import { describe, it, expect, afterEach } from 'vitest';
import { PanelLayout, MangaPanel } from './PanelLayout';

afterEach(cleanup);

describe('PanelLayout and MangaPanel', () => {
    it('configures CSS Grid columns, gutter, and inherited border tokens', () => {
        const { container } = render(
            <PanelLayout columns={3} gutter={16} borderWidth={5} borderColor="#222222">
                <MangaPanel colSpan={2}>Hero</MangaPanel>
                <MangaPanel>Side</MangaPanel>
            </PanelLayout>,
        );
        const layout = container.firstElementChild as HTMLElement;
        expect(layout.style.gridTemplateColumns).toMatch(/^repeat\(3, minmax\(0(px)?, 1fr\)\)$/);
        expect(layout.style.gap).toBe('16px');
        expect(layout.style.getPropertyValue('--panel-border-width')).toBe('5px');
        expect(layout.style.getPropertyValue('--panel-border-color')).toBe('#222222');

        const hero = layout.children[0] as HTMLElement;
        expect(hero.style.gridColumn).toBe('span 2');
    });

    it('applies polygon clip paths and counter-skewed inner wrapper', () => {
        const { container } = render(
            <PanelLayout>
                <MangaPanel clip="slant-left" skew={-8}>
                    <span>Action</span>
                </MangaPanel>
            </PanelLayout>,
        );
        const panel = container.firstElementChild?.firstElementChild as HTMLElement;
        expect(panel.getAttribute('data-clip')).toBe('slant-left');
        expect(panel.style.transform).toBe('skewX(-8deg)');
        expect(panel.style.clipPath).toContain('polygon(');
        expect(panel.innerHTML).toContain('skewX(8deg)');
    });
});
