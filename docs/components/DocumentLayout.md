# DocumentLayout

The technical shell of a page, with no design in it. Use it when a site draws
its own header and footer; `BaseLayout` is this plus the shared `Header` and
`Footer`.

---

It writes `<html lang>`, the [SEOHead](SEOHead.md) (title, description, robots,
canonical, Open Graph, JSON-LD), the `designTokens` as CSS custom properties on
`:root`, a small CSS reset in `@layer base`, a visible `:focus-visible` ring,
smooth scrolling only when the visitor has not asked for reduced motion, a skip
link and the `<main id="main-content">` landmark. It draws nothing else.

```astro
---
import DocumentLayout from '@astro-fleet/shared-ui/src/layouts/DocumentLayout.astro';
import SiteHeader from '../components/SiteHeader.astro';
import SiteFooter from '../components/SiteFooter.astro';
---
<DocumentLayout title="About" description="..." siteName="Acme" lang="en" designTokens={tokens}>
  <SiteHeader slot="header" />
  <h1>About</h1>
  <SiteFooter slot="footer" />
</DocumentLayout>
```

**Slots:** default (inside `<main>`), `head` (end of `<head>`), `header` (before
`<main>`), `footer` (after `<main>`), `footer-scripts` (end of `<body>`).

**Props:** every [SEOHead](SEOHead.md) prop, plus `lang` (default `en`),
`designTokens`, `skipLinkText` (default `Skip to main content`; translate it on
non-English pages), `bodyClass` and `theme`.
