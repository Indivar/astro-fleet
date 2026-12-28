/**
 * The theming contract every Astro Fleet layout reads. Technical only: it says
 * which CSS custom properties exist, not what they look like. Presets live in
 * presets.ts.
 */
export interface DesignTokens {
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    cta: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  heroLayout: 'centered' | 'split' | 'fullwidth';
  ctaStyle: 'rounded' | 'square' | 'pill';
  spacing: 'compact' | 'normal' | 'spacious';
}
