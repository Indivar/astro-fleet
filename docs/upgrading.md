# Upgrading from 2.x to 3.0

New projects need none of this: `bunx create-astro-fleet` already creates a 3.0
fleet. This page is for a fleet you started from an earlier version.

## You do not have to upgrade today

A fleet is your own copy of the template. Nothing updates by itself, and a 2.x
project keeps building as it is.

| You want | Use |
|---|---|
| Astro 7, the current version | the `main` branch, or `bunx create-astro-fleet` |
| Astro 6, the previous version | the `2.x` branch, or `bunx create-astro-fleet@0.5.2` |

- If your project pulls from this repository, follow `2.x`, not `main`, until you
  upgrade. `main` is Astro 7 now and can break an Astro 6 site.
- Do not point the new CLI at the old template with `--template`. It writes
  settings that only 3.0 has. Use version 0.5.2 of the CLI instead.
- 2.x does not get the security fixes in 3.0, so plan the move.

The rest of this page is the upgrade. Work on a new branch, commit everything
first, and build once before you start so you know what worked. To go back, switch
to your old branch and run `bun install`.

## 1. Node

Astro 7 needs **Node 22.23.4 or newer**. Check with `node --version`, and update
your CI and hosting build settings too. The template's `.nvmrc` asks for Node 24.

## 2. Bring in the shared code

```bash
git remote add fleet https://github.com/Indivar/astro-fleet.git   # once
git fetch fleet --tags
git checkout v3.0.0 -- packages scripts .nvmrc
```

This **replaces** `packages/` and `scripts/`. If you edited a shared component,
compare first with `git diff HEAD v3.0.0 -- packages scripts` and put your change
back afterwards, ideally as a copy in your site's own `src/components/`.

## 3. Each site's `package.json`

Match the versions in the template's `sites/starter/package.json`: `astro` at
`^7.5.3`, `@astrojs/check` at `^0.9.12`, `@astrojs/sitemap` at `^3.7.8`. If a site
uses React, Markdoc or Keystatic, copy those versions from
`sites/meridian-advisory.com/package.json`. Then run `bun install`.

## 4. Each site's `astro.config.mjs`

Two settings, both already in every template site:

```js
import { cssTarget } from '@astro-fleet/shared-ui/utils/css-target.mjs';

export default defineConfig({
  // ...
  compressHTML: true,
  vite: { plugins: [tailwindcss()], build: { cssTarget } },
});
```

- **`compressHTML: true`** keeps the space between inline elements written on
  separate lines. Astro 7 drops it by default, which joins words together.
- **`cssTarget`** keeps CSS working in older supported browsers. Astro 7
  otherwise targets only the newest, and Safari 17 and older lose blur effects.

## 5. Your own CSS

Where you write both blur properties, put the `-webkit-` line first. In the other
order the build drops the standard one, and Chrome and Firefox show no blur.

```css
-webkit-backdrop-filter: blur(12px);
backdrop-filter: blur(12px);
```

## 6. Photos

```bash
python3 scripts/responsive-images.py --all
```

Commit the new files under `public/images/_r/`. Without this the site still
works, but it keeps offering the old sizes.

Then look at your pages. Photos in fixed-height frames used to show only their
top and are now framed correctly, so a workaround you added may no longer be
needed. If a subject is cut off, see
[Keeping the subject in frame](images.md#keeping-the-subject-in-frame).

## 7. Translated sites only

A translated passage that contains a photo gets a new key, so its translation has
to be moved to that key. Check the page counts printed by the build: a page that
falls below its threshold is withheld **without failing the build**.

## 8. Check

```bash
bun run build
bun run lint
python3 scripts/responsive-images.py --check
python3 scripts/localize-stock-images.py --check
```

Look at each site at phone and desktop width before you deploy it.

The full list of changes is in the [changelog](../CHANGELOG.md).
