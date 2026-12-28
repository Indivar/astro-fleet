/**
 * responsiveImages(): Astro integration, shared by every site.
 *
 * After the build, rewrites each <img src="/images/....(jpg|png|webp)"> whose
 * file has pre-generated renditions (public/images/_r/manifest.json, made by
 * scripts/responsive-images.py) into:
 *
 *   <picture>
 *     <source type="image/avif" srcset="… 480w, … 768w, …" sizes="…">
 *     <source type="image/webp" srcset="…" sizes="…">
 *     <img src="/images/original.jpg" width height loading decoding …>
 *   </picture>
 *
 * The browser then downloads only the rendition that fits the slot on that
 * screen. Nothing is generated at build time; the files are committed.
 *
 * Per-image control from templates (all optional):
 *   data-sizes="100vw"        the `sizes` hint (default below). Start it with "auto, "
 *                             for a lazy photo that CSS sizes to a fixed frame
 *   data-no-picture           leave this <img> alone
 *   fetchpriority="high"      kept; such images are treated as above the fold
 *                             (no lazy loading, sizes defaults to 100vw)
 *   loading="eager"           kept (default is lazy)
 *   data-below-fold           never treat this one as the page's main picture
 *
 * What loads first. A main picture marked lazy waits for layout
 * before it is even requested, which readers see as a slow image. So:
 *   - the first content photo with little text before it is the page's main
 *     picture: eager, fetchpriority="high", whatever the template said, unless
 *     the page already marks one itself;
 *   - images inside the page <header> (the logo) are never lazy.
 *
 * Default sizes: a lazy image says "auto", so the browser uses the slot's real
 * width; browsers without it use the fallback after the comma. "auto" makes the
 * browser ignore the file's own shape, so it is used only when the tag's width
 * and height agree with the file; otherwise the image could change size. A logo or avatar
 * with a small width attribute uses that width. Otherwise full width on phones,
 * half the viewport on larger screens, which errs on the side of a slightly
 * larger file, never a blurry one.
 *
 * Phones with a 3x screen get files up to 768 px (about 2x). The extra detail
 * of a 1200 px file cannot be seen at that size and doubles the download.
 *
 * Usage in astro.config.mjs:
 *   import responsiveImages from '@astro-fleet/shared-ui/utils/responsive-images.mjs';
 *   integrations: [sitemap(), responsiveImages()]
 *
 * Options: { sizes: '(max-width: 768px) 100vw, 50vw' }
 */
/** The main picture: at least this wide, with at most this much text before it. */
const MAIN_MIN_WIDTH = 300;
const MAIN_MAX_TEXT = 700;
/** Widest file a phone is offered. */
const PHONE_MAX = 768;

export default function responsiveImages(opts = {}) {
  const defaultSizes = opts.sizes ?? '(max-width: 768px) 100vw, 50vw';
  return {
    name: 'responsive-images',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const { readdir, readFile, writeFile } = await import('node:fs/promises');
        const { join } = await import('node:path');
        const { fileURLToPath } = await import('node:url');
        const root = fileURLToPath(dir);
        let manifest;
        try {
          manifest = JSON.parse(await readFile(join(root, 'images/_r/manifest.json'), 'utf8'));
        } catch {
          // A site with no photos has no manifest. That is fine, and not worth a warning.
          logger.info('no images/_r/manifest.json; nothing to rewrite (run scripts/responsive-images.py if this site has photos)');
          return;
        }
        // Where the subject sits in each photo (optional, per site): image-subjects.json,
        // filled in by scripts/image-subjects.mjs. A photo listed there is framed on
        // its subject in every slot that crops. data-no-subject opts an <img> out.
        let subjects = {};
        try {
          subjects = JSON.parse(await readFile(join(process.cwd(), 'image-subjects.json'), 'utf8')).images;
        } catch (e) {
          if (e.code !== 'ENOENT') throw e;
        }
        const frame = (tag, key) => {
          const s = subjects[key];
          if (!s || hasAttr(tag, 'data-no-subject')) return tag;
          const css = `object-fit:${s.fit};object-position:${s.position}${s.bg ? `;background:${s.bg}` : ''}`;
          const own = attr(tag, 'style');
          return own === undefined
            ? tag.replace(/<img\b/i, `<img style="${css}"`)
            : tag.replace(/\sstyle=("[^"]*"|'[^']*')/i, ` style="${own.replace(/;?\s*$/, ';')}${css}"`);
        };
        const walk = async (d) => {
          const out = [];
          for (const e of await readdir(d, { withFileTypes: true })) {
            const p = join(d, e.name);
            if (e.isDirectory()) out.push(...(await walk(p)));
            else if (e.name.endsWith('.html')) out.push(p);
          }
          return out;
        };
        const attr = (tag, name) => {
          const m = tag.match(new RegExp(`\\s${name}=("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
          return m ? (m[2] ?? m[3] ?? m[4]) : undefined;
        };
        const hasAttr = (tag, name) => new RegExp(`\\s${name}(=|\\s|/?>)`, 'i').test(tag);
        let rewritten = 0, files = 0, mains = 0;
        for (const file of await walk(root)) {
          const html = await readFile(file, 'utf8');
          // Skip images already inside <picture> by masking those blocks first.
          const pictures = [];
          const masked = html.replace(/<picture\b[\s\S]*?<\/picture>/gi, (m) => {
            pictures.push(m);
            return `\u0000PIC${pictures.length - 1}\u0000`;
          });
          // The page's own header, and its main picture (see the note at the top).
          const headStart = masked.search(/<header\b/i);
          const headEnd = headStart < 0 ? -1 : masked.indexOf('</header>', headStart);
          const inHeader = (at) => at > headStart && at < headEnd;
          let main = -1;
          if (!/<(img|link)\b[^>]*fetchpriority=["']?high/i.test(html)) {
            const from = Math.max(masked.search(/<main\b/i), headEnd, 0);
            for (const m of masked.slice(from).matchAll(/<img\b[^>]*>/gi)) {
              const meta = manifest[(attr(m[0], 'src') || '').split('?')[0]];
              const w = Number(attr(m[0], 'width')) || meta?.w || 0;
              if (!meta || w < MAIN_MIN_WIDTH || hasAttr(m[0], 'data-no-picture') || hasAttr(m[0], 'data-below-fold')) continue;
              const words = masked.slice(from, from + m.index)
                .replace(/<(script|style|svg|template)\b[\s\S]*?<\/\1>/gi, '')
                .replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
              if (words.length <= MAIN_MAX_TEXT) main = from + m.index;
              break;
            }
          }
          const next = masked.replace(/<img\b[^>]*>/gi, (raw, at) => {
            let tag = frame(raw, (attr(raw, 'src') || '').split('?')[0]).replace(/\sdata-below-fold(=("[^"]*"|'[^']*'))?/i, '');
            if (at === main) {
              tag = tag.replace(/\s(loading|fetchpriority)=("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/<img\b/i, '<img fetchpriority="high"');
              mains++;
            } else if (inHeader(at)) {
              tag = tag.replace(/\sloading=("[^"]*"|'[^']*'|[^\s>]+)/i, '').replace(/<img\b/i, '<img loading="eager"');
            }
            if (hasAttr(tag, 'srcset') || hasAttr(tag, 'data-no-picture')) return tag;
            const src = attr(tag, 'src');
            if (!src) return tag;
            const key = src.split('?')[0];
            const meta = manifest[key];
            if (!meta) return tag;
            const high = (attr(tag, 'fetchpriority') || '').toLowerCase() === 'high';
            const lazy = !high && (attr(tag, 'loading') || 'lazy').toLowerCase() === 'lazy';
            const wide = Number(attr(tag, 'width')) || 0;
            const given = attr(tag, 'data-sizes')
              ?? (wide && wide <= 200 ? `${wide}px` : high && at !== main ? '100vw' : defaultSizes);
            const tall = Number(attr(tag, 'height')) || 0;
            const trueShape = !wide || (tall && Math.abs(wide / tall / (meta.w / meta.h) - 1) < 0.01);
            const asked = /^auto\b/i.test(given);
            const small = /^\d+px$/.test(given) && parseInt(given, 10) <= 200 ? parseInt(given, 10) : 0;
            const auto = lazy && (asked || (!small && trueShape));
            const sizes = asked ? (lazy ? given : given.replace(/^auto\s*,?\s*/i, '') || defaultSizes) : auto ? `auto, ${given}` : given;
            // A logo or thumbnail never needs more than twice its shown width.
            const cap = small ? (meta.widths.find((w) => w >= small * 2) ?? Infinity) : Infinity;
            const set = (fmt, max = Infinity) => meta.widths.filter((w) => w <= Math.min(max, cap)).map((w) => `/images/_r/${meta.slug}-${w}.${fmt} ${w}w`).join(', ');
            let img = tag.replace(/\sdata-sizes=("[^"]*"|'[^']*'|[^\s>]+)/i, '');
            if (!hasAttr(img, 'width')) img = img.replace(/<img\b/i, `<img width="${meta.w}" height="${meta.h}"`);
            if (!hasAttr(img, 'loading') && !high) img = img.replace(/<img\b/i, '<img loading="lazy"');
            // "auto" on a <source> only counts when the <img> says it too.
            if (auto) img = img.replace(/<img\b/i, `<img sizes="${sizes}"`);
            if (!hasAttr(img, 'decoding')) img = img.replace(/<img\b/i, '<img decoding="async"');
            const phone = !small && meta.widths.includes(PHONE_MAX) && meta.widths.at(-1) > PHONE_MAX;
            const sources = [
              ...(phone ? meta.formats.map((f) => `<source hidden media="(max-width: 600px)" type="image/${f}" srcset="${set(f, PHONE_MAX)}" sizes="${sizes}">`) : []),
              ...meta.formats.map((f) => `<source hidden type="image/${f}" srcset="${set(f)}" sizes="${sizes}">`),
            ].join('');
            rewritten++;
            // display:contents takes the wrapper out of layout, so the <img> is
            // still sized by the frame its CSS was written for. Without it,
            // height:100% resolves against <picture> (auto), the photo renders
            // at its natural height and the frame shows only its top.
            // hidden on each <source>: otherwise, in a grid or flex parent, every
            // one of them becomes an empty item and takes a column and a gap.
            return `<picture style="display:contents">${sources}${img}</picture>`;
          });
          const restored = next.replace(/\u0000PIC(\d+)\u0000/g, (_, i) => pictures[Number(i)]);
          if (restored !== html) {
            await writeFile(file, restored);
            files++;
          }
        }
        logger.info(`responsive-images: ${rewritten} <img> rewritten in ${files} pages, ${mains} main pictures prioritised`);
      },
    },
  };
}
