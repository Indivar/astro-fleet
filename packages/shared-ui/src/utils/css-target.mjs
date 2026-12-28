/**
 * Browsers the production CSS must still work in.
 *
 * Astro 7 minifies CSS for the newest browsers only, which strips
 * `-webkit-backdrop-filter` and leaves Safari 17 and older with no blur. Use as
 * `vite.build.cssTarget`. Same list as Vite's default `build.target`.
 *
 * Source order matters too: write the -webkit- line first and the standard line
 * last, or the standard one is dropped and Chrome shows no blur.
 */
export const cssTarget = ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'];
