/**
 * schema.org BreadcrumbList for a trail of pages. Breadcrumb.astro uses it for
 * its visible trail; a page that draws its own trail can emit the same data:
 *
 *   <script type="application/ld+json" set:html={JSON.stringify(breadcrumbJsonLd(items, Astro.site?.origin))} />
 *
 * `baseUrl` is prepended to each `href`, so pass the site origin when the hrefs
 * are root-relative. The last item usually has no href (the current page).
 */
export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[], baseUrl = ''): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${baseUrl}${item.href}` } : {}),
    })),
  };
}
