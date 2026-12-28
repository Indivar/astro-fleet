import type { DesignTokens } from './types';

/**
 * The colour and font tokens as CSS custom property declarations, for a
 * `:root { ... }` block. This is the function BaseLayout and DocumentLayout use.
 *
 * `heroLayout`, `ctaStyle` and `spacing` are deliberately not emitted: they are
 * choices components read in TypeScript, and a `--spacing` custom property on
 * :root would replace Tailwind 4's own `--spacing` unit and break every
 * spacing utility on the page.
 */
export function tokensToCSSVars(tokens: DesignTokens): string {
  return `
    --color-primary: ${tokens.colors.primary};
    --color-secondary: ${tokens.colors.secondary};
    --color-accent: ${tokens.colors.accent};
    --color-background: ${tokens.colors.background};
    --color-text: ${tokens.colors.text};
    --color-cta: ${tokens.colors.cta};
    --font-heading: ${tokens.fonts.heading};
    --font-body: ${tokens.fonts.body};
  `.trim();
}

/** The same tokens as an object, for `style={...}` on a single element. */
export function tokensToCSSVarsObject(tokens: DesignTokens): Record<string, string> {
  return {
    'color-primary': tokens.colors.primary,
    'color-secondary': tokens.colors.secondary,
    'color-accent': tokens.colors.accent,
    'color-background': tokens.colors.background,
    'color-text': tokens.colors.text,
    'color-cta': tokens.colors.cta,
    'font-heading': tokens.fonts.heading,
    'font-body': tokens.fonts.body,
  };
}
