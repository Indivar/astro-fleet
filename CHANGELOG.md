# Changelog

All notable changes to Astro Fleet are recorded here.

Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the
project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Two version numbers move independently:

- **Astro Fleet** — the template and shared packages. Tagged `vX.Y.Z`.
- **`create-astro-fleet`** — the scaffolding CLI, published to npm.

The CLI pins the template it clones to a specific Fleet tag, so a Fleet release
that changes the template needs a matching CLI release. If it does not get one,
new projects silently scaffold from the previous version.

---

## [Unreleased]

### Documentation

- **New: `docs/upgrading.md`**, the steps from 2.x to 3.0.
- **New: the `2.x` branch**, for projects that stay on Astro 6. The README says which
  branch and which CLI version to use for each.
- README, `CLAUDE.md`, the component index and the CLI README now match 3.0: image
  widths, `image-subjects.mjs`, `DocumentLayout`, `breadcrumbJsonLd()`, the two
  `astro.config.mjs` settings, component counts and where presets live.
- The docs say to install with Bun. `npm install` does not support this workspace.

---

## [3.0.0] — 2026-12-28

Astro 7, images that load sooner, and a page shell without the design. It needs a
newer Node, so it is a major version.

### Added

- **`image-subjects.json` and `scripts/image-subjects.mjs`**: mark where the subject
  sits in a photo and every cropped slot keeps it in view. See `docs/images.md`.
- **`shared-ui/utils/css-target.mjs`**: the browsers production CSS must work in,
  used as `vite.build.cssTarget`. Astro 7 otherwise targets only the newest ones.
- **`DocumentLayout`**: the SEO head, token variables, CSS reset, focus ring,
  skip link and `<main>` landmark, with no header, footer or styling of its own.
  For sites that draw their own chrome. Takes `lang` and a translatable
  `skipLinkText`.
- **`breadcrumbJsonLd()`** in `shared-ui/src/utils/breadcrumb-jsonld.ts`, so a page
  with its own breadcrumb trail can emit the same `BreadcrumbList`.
- `@astro-fleet/config` exports `.`, `./types` and `./presets` as well as
  `./tokens` and `./css`.

### Changed

- **Upgraded to Astro 7.5.3**, with the matching React, Markdoc, sitemap, RSS and
  check packages. It includes the security fixes made since 6.1.7.
- **Node 22.23.4 or newer is required**, because Astro refuses to run on anything
  older. `.nvmrc` asks for Node 24, and the CLI now declares the same minimum.
- **`compressHTML: true` is set in every site and in both site generators.** Astro 7
  drops the space between inline elements written on separate lines. On the starter
  that changed enough text to withhold the Spanish pages without failing the build.
- Dependencies refreshed. Known vulnerabilities reported by `bun audit` fell from
  131 in 2.6.2 to 11, none critical. The CLI downloads templates with giget 3, which
  no longer uses the vulnerable `tar` 6.
- `create-astro-fleet` 0.6.0 pins this tag.
- **`BaseLayout` is now `DocumentLayout` plus `Header` and `Footer`.** Pages render
  the same markup apart from whitespace.
- **Smooth scrolling respects reduced motion.** `scroll-behavior: smooth` now
  applies only under `prefers-reduced-motion: no-preference`.
- `tokensToCSSVars` has one definition, in `packages/config/src/css.ts`; the
  copy in `shared-ui/src/utils/tokens.ts` re-exports it.

### Changed: images load sooner

- **A page's main picture is never lazy**, and neither is the header logo.
- **Lazy photos use `sizes="auto"`**, phones get files up to 768 px, and logos and
  thumbnails at most twice their shown size.
- **Renditions come in eight widths and have a weight limit.** Run
  `scripts/responsive-images.py --all` once after upgrading. A translation unit that
  contains a `<picture>` gets a new key, because its placeholders are renumbered.
- **Each generated `<source>` is `hidden`**, so a grid or flex parent no longer
  counts it as an item.

### Fixed

- **Photos in fixed-height frames showed only their top.** The build's `<picture>`
  wrapper broke `height: 100%` on the `<img>`; it is now `display: contents`.
- Two photos that differ only in extension no longer share one set of renditions.
- **Blur behind the header and call-to-action works in every browser on Astro 7.**
  The standard `backdrop-filter` now follows the `-webkit-` line. In the other order
  the minifier removed the standard one, and Chrome and Firefox showed no blur.
- **`tokensToCSSVars` from `@astro-fleet/config/css` no longer writes
  `--spacing`, `--hero-layout` or `--cta-style`.** On a Tailwind 4 site a
  `--spacing: normal` on `:root` replaced Tailwind's spacing unit and broke every
  spacing utility. It now matches the function `BaseLayout` always used.

---

## [2.6.2] — 2026-09-26

The phone menu stops widening every page.

### Fixed

- **The closed mobile menu no longer makes the page scroll sideways.** It was
  parked off screen with `translateX(100%)`, which counts toward the page's
  scrollable width, so on a 375px phone every page using the shared `Header`
  measured about 734px wide and could be panned sideways. Its links also
  stayed in the keyboard tab order while invisible. The closed state is now a
  short fade with `visibility: hidden`: nothing overflows, hidden links cannot
  take focus, and `prefers-reduced-motion` turns the fade off.
- **A long text logo wraps instead of pushing the menu button off screen.**
  With `flex-shrink: 0`, a company name set as text could be wider than the
  space left beside the search and menu buttons. Text logos may now wrap onto
  two lines. Image logos are unchanged.

### Changed

- `create-astro-fleet` 0.5.2 pins this tag.

---

## [2.6.1] — 2026-09-22

Analytics stays out of the numbers when the site is not the real site.

### Fixed

- **`Analytics` sends nothing unless the page is on the production host.**
  Every `astro dev`, `astro preview`, automated test run and preview deploy was
  loading the production GA4 tag and writing test traffic into the live
  property, where it can easily outnumber real visitors. The component now
  compares `location.hostname` with the host in `Astro.site` (www and bare
  forms both accepted) and, on any other host, loads nothing, sends nothing
  and shows no consent banner. Nothing to configure: `site` in
  `astro.config.mjs` is already the source. A site with no `site` set behaves
  as before.

### CLI

- `create-astro-fleet` 0.5.1, pinned to `v2.6.1`. 0.5.0 was never published
  to npm; 0.5.1 supersedes it.

---

## [2.6.0] — 2026-09-14

A dropdown that can carry a long menu without becoming a column of twenty.

### Added

- **Grouped, multi-column dropdowns, opt-in.** Give any child in `navigation` a
  `group` and that item's dropdown becomes a panel with headings and columns.
  Leave `group` off and the dropdown renders exactly as it did before, a single
  column, so a site that does not want this sees no change at all.

  ```ts
  {
    label: 'Services',
    href: '/services/',
    children: [
      { group: 'Build', label: 'Web applications', href: '/services/web/' },
      { group: 'Run',   label: 'Hosting',          href: '/services/hosting/' },
      { label: 'All services', href: '/services/' },
    ],
  }
  ```

  Children with no `group` sort last and share one full-width row at the foot of
  the panel, so general links like "All services" do not cost a whole column.

  The `starter` site ships a grouped Services menu, so every CI run exercises it.
  Headings carry through to the mobile drawer, which stays one scrolling column.

### Fixed

- **`create-astro-fleet` help showed the wrong template version.** `init.mjs`
  pinned v2.5.0 while `help.mjs` still printed v2.4.0, so the CLI reported a
  version it did not clone. Both now come from the same release.

### Notes

Three faults in the panel were found by measuring the rendered menu at 1440
rather than by reading the code, and are worth repeating because each looks
correct in source:

- anchored left, a wide panel on a nav item near the end of the bar ended 175px
  past the viewport; it is anchored to the item's right edge instead;
- anchored right, it then overhung the left edge, because a panel wider than the
  space either side cannot be fixed by choosing a side;
- `grid-template-columns: repeat(auto-fit, ...)` with a `max-width` let three
  groups render as six columns, 1302px wide. The column count now comes from the
  data and the columns are bounded.

---

## [2.5.0] — 2026-09-11

An optional second language, held back from Google until a person has read it,
and a component reference split into pages a non-specialist can follow.

### Added

- **Translation, entirely optional.** Three scripts in `packages/shared-ui/scripts/`
  take a built English site and write a complete translated copy into
  `dist/<code>/`. English keeps the root, so no URL that ranks today moves.
  Source pages are never duplicated: the extractor reads the finished HTML, so
  one set of `.astro` files serves every language and an English copy fix can
  never leave a translation silently stale.

  A site opts in by adding `i18n/locales.json` and two commands to its build
  script. Without that file both scripts exit immediately, write nothing and
  print nothing, so a single-language site is untouched. Full walkthrough in
  [docs/i18n.md](docs/i18n.md).

- **`LanguageSwitcher`**, and `showLanguages` on `Header` and `BaseLayout`. Off
  by default. The control ships hidden and is filled in after the build, once
  it is known which languages really have the page being rendered, so it never
  offers a language that would land on English text or a 404.

- **Translated pages are `noindex` until reviewed.** A locale marked
  `"reviewed": false` is live for visitors through the switcher but carries
  `noindex, follow` and stays out of the sitemaps. Google's spam policy names
  machine translation published without human review as scaled content abuse,
  and the penalty lands on the domain rather than on the one language. One flag
  in `locales.json` publishes a language the day a person signs it off.

- **A worked example.** The `starter` site ships in English and Spanish, 122
  units, so the pipeline is exercised by CI on every pull request and there is
  something real to read before setting it up yourself.

### Changed

- **Component documentation is now one page per component**, under
  [`docs/components/`](docs/components/README.md). Each page opens with what the
  component is in a sentence, when to use it and when to use something else,
  every setting in a plain table rather than a TypeScript interface, a
  copy-paste example, and the mistakes people actually make. The full technical
  reference is kept at the bottom of each page. `docs/components.md` remains as
  an index so existing links still work.

- **Header spacing trimmed** so a full navigation, search, the language control
  and a call-to-action fit 1280px without the row overflowing: menu link padding
  1rem to 0.75rem, menu gap halved, container padding 1.5rem to 1.25rem with a
  0.5rem gap. `.header__lang` carries `flex: none`, because a flex row that
  overflows crushes a zero-intrinsic-width SVG icon to nothing rather than
  shrinking the text beside it.

---

## [2.4.0] — 2026-08-28

Images served at the size the slot needs, headers that say no to everything
not listed, and a contact form that counts a lead only after the endpoint
took it.

### Added

- **Responsive images, pre-generated.** `scripts/responsive-images.py` writes
  AVIF and WebP renditions at 480, 768, 1200 and 1920 px into
  `public/images/_r/` with a manifest, once, on the machine that adds the
  photo. The renditions are committed. `responsiveImages()` from
  `@astro-fleet/shared-ui/utils/responsive-images.mjs`, now in every site's
  `astro.config.mjs`, rewrites each built `<img>` that has renditions into
  `<picture>` with both `srcset`s, a `sizes` hint, `width` and `height`,
  `loading="lazy"` and `decoding="async"`. Markdown images get the same
  treatment because it runs on the finished HTML. Per image: `data-sizes`,
  `fetchpriority="high"`, `data-no-picture`.

  Nothing runs at build time beyond reading files already in the repo, so CI
  needs nothing installed. Python 3 and Pillow are the one extra, and only for
  whoever adds photos. There is deliberately no Node version of the generator.

  `--check` fails when a built page serves an image over 150 KB without
  `srcset`. `scripts/image-weight.py` prints the image bytes a browser would
  download per page, before and after, at 375 and 1440 px.

- **`scripts/localize-stock-images.py`** brings hotlinked Unsplash and Pexels
  photos in-house: downloads the original once into `_media/stock-originals/`
  with a licence manifest, writes WebP renditions, rewrites the URLs in `src/`.
  `--helper-id-regex` covers sites that build URLs from bare ids. `--check`
  fails on any hotlink left in built HTML.

- **`scripts/cf-canonical-redirects.py`** creates one 301 Single Redirect rule
  per Cloudflare zone from `infrastructure/zones.json` (start from
  `zones.example.json`), so each site answers on one host. A Pages project
  with apex and www both attached serves 200 on both, which is every page as
  duplicate content. `--check` HEADs each host and needs no token.

- **Security headers in the starter's `_headers`**: HSTS,
  `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `No-Vary-Search`, cache lifetimes per path, and an
  enforced `Content-Security-Policy` that allows `'self'` and the inline
  styles and scripts Astro emits. Placeholders for the form endpoint, GA4 and
  the Cloudflare Web Analytics beacon are marked in the file. The three demo
  sites carry the same file.

- **`ContactForm`** gains an off-screen `_hp` honeypot, two hidden status
  lines (`[data-cf-status="success"]` and `[data-cf-status="error"]`, with
  `successText` and `errorText` props), and a disabled style for the submit
  button. The starter's contact page carries a working submit handler that
  posts JSON, shows the states, disables the button while in flight, and fires
  `generate_lead` only after a 2xx.

- **`docs/images.md`**, and new sections in `docs/deployment.md` (one
  canonical host; security headers, with the table of which host goes in
  which directive), `docs/components.md` (the submit handler pattern and why
  each line is there), and `docs/seo-recipes.md` (canonical host, CSP, and
  the note that Lighthouse's `robots-txt` audit does not parse
  `Content-Signal` and fails on a valid file).

- **The starter ships one placeholder photo** with its renditions, so the
  rewrite can be seen in the build log before any real photo is added.

### Changed

- **`@astro-fleet/shared-ui`** is 1.1.0 and now declares `exports`:
  `./src/*`, `./utils/*` and `./scripts/*`. Existing import paths are
  unchanged.

- **The starter has search on**, with the index step in its build script and
  `search` and `searchPlaceholder` on every page, so a new site starts with
  the control wired and the index built.

- **`create-astro-fleet`** is 0.3.0 and pins template tag `v2.4.0`.

- **`docs/deployment.md`** now says, in one place, the rule learned the hard
  way: every host a page talks to must be in the CSP, and any change to
  `_headers` is verified in a real browser on the live site by submitting the
  form and reading the console. `curl` shows the header arrived; only the
  browser shows what it blocked.

### Fixed

- **`SiteSearch`'s trigger button had no accessible name below 700px**, where
  its text label is hidden and only the icon shows. It now carries
  `aria-label`.

- **`Footer` rendered a social icon with `href=""`** for any entry whose URL
  was left blank in `site-config.ts`. Entries without a destination are now
  skipped.

- **The consent banner's policy link was distinguishable from the text by
  colour alone.** It is now underlined.

---

## [2.3.0] — 2026-08-23

Two shared components and a documentation set built to be executed rather than
read.

### Added

- **`SiteSearch`** — search across every page, with no server and no search
  service. The index is generated from the HTML that actually shipped, so a page
  whose copy changed cannot go missing from search and a page that never
  rendered cannot appear in it. Fetched on first use and never on load, about
  1.8 KB gzipped per page. `noindex` pages and the 404 are skipped. Keyboard
  throughout: `/` or Cmd/Ctrl-K opens, arrows move, Enter follows, Escape closes
  and returns focus to the control that opened it.

  Deliberately not a search library. A WebAssembly runtime with its own index
  format earns its size at a few thousand pages; on a forty-page marketing site
  it would be most of the JavaScript on the page.

- **`packages/shared-ui/scripts/search-index.mjs`** — the index generator. Takes
  `--dist`, `--public`, `--exclude` and `--body`. Runs after `astro build`.

- **`Analytics`** — GA4 behind a consent banner, wired through `BaseLayout` as
  `gaId` and `privacyHref`. Two props is the whole integration.

  Stricter than the usual Consent Mode v2 pattern, deliberately. The common
  approach loads `gtag.js` immediately with `analytics_storage: denied` and
  flips it later, which still fetches Google's script and still pings before
  anybody has agreed. Most privacy policies do not describe that. This one keeps
  the sentence they do use: nothing is requested from googletagmanager.com until
  the visitor accepts. Consent Mode defaults are still set before the script
  arrives, because a granted signal needs something to update.

  Global Privacy Control is read as a decline. The choice lives in
  `localStorage`, shared across an origin so nobody is asked twice.
  `window.track(name, params)` is available everywhere and is a no-op until
  consent, so callers never have to check. `requireConsent={false}` restores the
  standard behaviour for anyone who wants it.

- **`docs/build-a-site-with-claude.md`** — clone to live domain with Claude
  Code, with the exact sentences to type at each step, a troubleshooting
  section, and an honest list of what this repo does not do.

- **`CHANGELOG.md`** — this file. Earlier versions reconstructed from the
  published GitHub releases.

### Changed

- **`CLAUDE.md` rewritten** from a 108-line reference into an operating manual.
  It now carries the whole path: prerequisites with the checks to actually run,
  the five questions to ask in one message and the longer list not to ask about,
  scaffolding, design direction including the generic looks to avoid, copy
  rules, each feature and how to switch it on, deployment down to the individual
  DNS record, and a verification checklist that insists on numbers rather than
  adjectives.

  Its section 9 lists nine failure modes that have shipped silently in real
  projects. None of them produce an error: an undefined CSS custom property
  deleting a whole declaration, a reset outranking the flow rhythm, a descendant
  selector repainting a component, `getStaticPaths` not seeing its own
  frontmatter, a redirect splat shadowing real routes, search returning nothing
  in development, a `nowrap` column holding prose, trailing-slash mismatches in
  redirects, and Cloudflare rewriting email addresses out of the served HTML.

- **`BaseLayout`** takes four new optional props: `search`, `searchPlaceholder`,
  `gaId`, `privacyHref`. All features are off by default.

- **`Header`** takes `search` and `searchPlaceholder`, and renders the search
  control only when asked.

- **Showcase** in the README now lists seven production sites, each checked live
  and returning 200 on the day of release: edubold.com, moiengineering.com,
  hybridagrobots.com, indivar.com, stakteck.com, vairi.com, claspt.app.

- **`docs/components.md`** documents both new components in full, including the
  nine CSS custom properties that restyle the search panel and the seven that
  restyle the consent bar.

### Fixed

- **Analytics no longer ships its script to sites that do not use it.** It is
  rendered conditionally in `BaseLayout`, so a site with no `gaId` carries
  none of it. Measured at 1.4 KB per page on the two demo sites that leave it
  off.

- **Component count corrected** across four files. The README said 22,
  `docs/components.md` said 22, `docs/framework-integrations.md` said 22 twice.
  The real count is 24.

- **Duplicate `### Analytics` heading** in `docs/components.md` produced an
  ambiguous anchor, and the older of the two recommended pasting a raw `gtag`
  snippet, which contradicts the new component. It is now
  "Other analytics providers" and points at the built-in.

- **Root `package.json` version** was stuck at `1.0.0` while the repository was
  tagged `v2.2.0`. It now tracks the tag.

---

## [2.2.0] — 2026-04-17

### Added

- **`create-astro-fleet` CLI** — scaffold a new fleet, or add a site to an
  existing one, without cloning the repo. `bunx create-astro-fleet`.
- **Keystatic CMS example** in the Meridian demo, with the access-control
  caveats documented.
- **SEO hardening** — P0 meta fixes, automatic JSON-LD, security headers, RSS,
  and `docs/seo-recipes.md` covering per-page OG images, git-based sitemap
  `lastmod`, `llms.txt`, IndexNow, markdown alternates and build-time
  validation.

### Changed

- CLI install flow detects the package manager from `npm_config_user_agent`
  (bun, pnpm, yarn, npm) and offers to install after scaffolding.
- CLI pins its default template to a Fleet tag via a `TEMPLATE_VERSION`
  constant.

### Fixed

- CLI flag parser treats `--no-*` and known boolean flags as pure booleans.
  Previously `--no-install` consumed the next positional argument.

---

## [2.1.0] — 2026-04-16

### Added

- `docs/framework-integrations.md` — adding React, Vue or Svelte islands,
  Islands Architecture, View Transitions and Content Collections.
- Astro capabilities reference.

### Changed

- Node 22 is now the documented requirement.

---

## [2.0.0] — 2026-04-16

### Changed

- **Upgraded to Astro 6**, with self-hosted fonts via the Astro Fonts API. No
  third-party font requests at runtime.

### Added

- CI badges and promotion drafts.

---

## [1.1.0] — 2026-04-16

### Added

- 12 further shared components, bringing the set to 22, each with full
  documentation.
- CI workflow and pull request template.

### Changed

- Comprehensive documentation rewrite, and all components integrated into the
  three demo sites.

---

## [1.0.0] — 2026-04-15

Initial release. Multi-site Astro monorepo with shared components, a design
token system with three presets, three demo sites, scaffolding scripts and
infrastructure templates. MIT licensed.

[2.4.0]: https://github.com/Indivar/astro-fleet/compare/v2.3.0...v2.4.0
[2.3.0]: https://github.com/Indivar/astro-fleet/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/Indivar/astro-fleet/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/Indivar/astro-fleet/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/Indivar/astro-fleet/compare/v1.1.0...v2.0.0
[1.1.0]: https://github.com/Indivar/astro-fleet/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Indivar/astro-fleet/releases/tag/v1.0.0
