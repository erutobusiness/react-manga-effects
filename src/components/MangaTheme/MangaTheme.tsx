import React from 'react';
import { MangaThemeContext } from '../../utils/theme';
import styles from './MangaTheme.module.css';

export type MangaThemePreset = 'monochrome' | 'shonen' | 'shoujo' | 'cyber' | 'sepia' | 'dark';

export interface MangaThemeProps {
    /**
     * Curated manga palette preset that sets `--manga-ink`, `--manga-paper`, `--manga-accent`, and `--manga-font`.
     * @default 'monochrome'
     */
    preset?: MangaThemePreset;
    /** Overrides `--manga-ink` (strokes, outlines, focus lines, text) */
    ink?: string;
    /** Overrides `--manga-paper` (balloon fill, panel background) */
    paper?: string;
    /** Overrides `--manga-accent` (highlight bursts, sparkles, shout tint) */
    accent?: string;
    /** Overrides `--manga-font` (dialogue and SFX lettering stack) */
    fontFamily?: string;
    /** Subtree receiving the manga theme tokens */
    children: React.ReactNode;
    /** Additional CSS class names */
    className?: string;
    /** Inline styles for the wrapper */
    style?: React.CSSProperties;
    /** Optional React 19 ref to the theme wrapper */
    ref?: React.Ref<HTMLDivElement>;
}

const THEME_TOKENS: Record<
    MangaThemePreset,
    { ink: string; paper: string; accent: string; font: string }
> = {
    monochrome: {
        ink: '#111111',
        paper: '#ffffff',
        accent: '#facc15',
        font: '"Hiragino Kaku Gothic StdN", "Yu Gothic", "Meiryo", system-ui, sans-serif',
    },
    shonen: {
        ink: '#1a1423',
        paper: '#fffbeb',
        accent: '#ef4444',
        font: '"Hiragino Kaku Gothic StdN", "Yu Gothic", "Meiryo", "Impact", sans-serif',
    },
    shoujo: {
        ink: '#881337',
        paper: '#fff1f2',
        accent: '#f472b6',
        font: '"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif',
    },
    cyber: {
        ink: '#0f172a',
        paper: '#f0f9ff',
        accent: '#6366f1',
        font: '"Hiragino Kaku Gothic StdN", "Yu Gothic", system-ui, sans-serif',
    },
    sepia: {
        ink: '#3b2a1a',
        paper: '#fbf5e6',
        accent: '#d97706',
        font: '"Hiragino Mincho ProN", "Yu Mincho", Georgia, serif',
    },
    dark: {
        ink: '#f8fafc',
        paper: '#0f172a',
        accent: '#facc15',
        font: '"Hiragino Kaku Gothic StdN", "Yu Gothic", system-ui, sans-serif',
    },
};

export const MangaTheme: React.FC<MangaThemeProps> = ({
    preset = 'monochrome',
    ink,
    paper,
    accent,
    fontFamily,
    children,
    className = '',
    style,
    ref,
}) => {
    const base = THEME_TOKENS[preset] ?? THEME_TOKENS.monochrome;
    const resolvedInk = ink ?? base.ink;
    const resolvedPaper = paper ?? base.paper;
    const resolvedAccent = accent ?? base.accent;
    const resolvedFont = fontFamily ?? base.font;
    const themeKey = `${preset}|${resolvedInk}|${resolvedPaper}|${resolvedAccent}`;

    const themeVars: React.CSSProperties & Record<`--${string}`, string> = {
        '--manga-ink': resolvedInk,
        '--manga-paper': resolvedPaper,
        '--manga-accent': resolvedAccent,
        '--manga-font': resolvedFont,
        color: 'var(--manga-ink)',
        fontFamily: 'var(--manga-font)',
        ...style,
    };

    const outerClass = className ? `${styles.root} ${className}` : styles.root;

    return (
        <MangaThemeContext.Provider value={themeKey}>
            <div ref={ref} className={outerClass} data-manga-theme={preset} style={themeVars}>
                {children}
            </div>
        </MangaThemeContext.Provider>
    );
};
