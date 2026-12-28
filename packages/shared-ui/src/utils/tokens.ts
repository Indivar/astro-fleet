import type { DesignTokens } from '@astro-fleet/config';

// One definition, in packages/config. Re-exported so existing imports keep working.
export { tokensToCSSVars, tokensToCSSVarsObject } from '@astro-fleet/config/css';

export function getSpacingScale(spacing: DesignTokens['spacing']): {
  section: string;
  block: string;
  element: string;
} {
  switch (spacing) {
    case 'compact':
      return { section: '3rem', block: '1.5rem', element: '0.75rem' };
    case 'spacious':
      return { section: '8rem', block: '3rem', element: '1.5rem' };
    case 'normal':
    default:
      return { section: '5rem', block: '2rem', element: '1rem' };
  }
}

export function getCTABorderRadius(ctaStyle: DesignTokens['ctaStyle']): string {
  switch (ctaStyle) {
    case 'square':
      return '0';
    case 'pill':
      return '9999px';
    case 'rounded':
    default:
      return '0.5rem';
  }
}
