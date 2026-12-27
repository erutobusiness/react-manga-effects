/**
 * Resolves CSS custom properties (e.g. `var(--manga-ink, #111111)`) into concrete color
 * strings usable by HTML5 Canvas 2D `fillStyle` / `strokeStyle`, which cannot evaluate
 * `var(...)` directly. Falls back cleanly in SSR / jsdom environments.
 */
export const resolveCssColor = (
    color: string,
    element: Element | null | undefined,
    fallback = '#111111',
): string => {
    const trimmed = color.trim();
    if (!trimmed.includes('var(')) {
        return trimmed || fallback;
    }

    const match = trimmed.match(/^var\(\s*(--[a-zA-Z0-9_-]+)\s*(?:,\s*([^)]+))?\)$/);
    if (!match) {
        return trimmed;
    }

    const [, varName, defaultVal] = match;
    if (typeof window !== 'undefined' && typeof getComputedStyle === 'function' && element) {
        const computed = getComputedStyle(element).getPropertyValue(varName).trim();
        if (computed) {
            return computed.includes('var(')
                ? resolveCssColor(computed, element, defaultVal?.trim() || fallback)
                : computed;
        }
    }

    return defaultVal?.trim() || fallback;
};
