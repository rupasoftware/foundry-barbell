import { URL } from 'node:url'
const escapeHtml = (value) =>
  value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
      })[character],
  )

export function publicationOrigin(siteUrl) {
  if (!siteUrl?.trim()) return null

  const url = new URL(siteUrl.trim())
  if (url.protocol !== 'https:' || url.username || url.password || url.href !== url.origin + '/') {
    throw new Error('VITE_SITE_URL must be an HTTPS origin without a path, query, or fragment')
  }
  return url.origin
}

export function sitePublication({
  VITE_SITE_URL,
  VITE_SITE_INDEXABLE,
  SITE_ENV,
  CF_PAGES,
  CF_PAGES_BRANCH,
  CF_PAGES_PRODUCTION_BRANCH = 'main',
}) {
  const origin = publicationOrigin(VITE_SITE_URL)
  const setting = VITE_SITE_INDEXABLE?.trim()

  if (setting && setting !== 'true' && setting !== 'false') {
    throw new Error('VITE_SITE_INDEXABLE must be true or false')
  }
  if (setting === 'true' && !origin) {
    throw new Error('VITE_SITE_URL is required when VITE_SITE_INDEXABLE is true')
  }

  if (setting === 'true' && SITE_ENV !== 'production') {
    throw new Error('Indexing requires SITE_ENV=production')
  }
  if (setting === 'true' && CF_PAGES === '1' && CF_PAGES_BRANCH !== CF_PAGES_PRODUCTION_BRANCH) {
    throw new Error('Cloudflare Pages preview branches cannot publish an indexable build')
  }
  if (setting === 'true' && new URL(origin).hostname.endsWith('.pages.dev')) {
    throw new Error('An indexable build requires the production custom domain')
  }

  return { origin, indexable: setting === 'true' }
}

export function createSeoFiles(html, { origin, indexable }) {
  const title = html.match(/<title>([^<]+)<\/title>/)[1]
  const description = html.match(/<meta\s+name="description"\s+content="([^"]+)"/)[1]
  const canonical = origin ? origin + '/' : null

  const tags = [
    `<meta name="robots" content="${indexable ? 'index, follow' : 'noindex, follow'}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="pt_BR">',
    '<meta property="og:site_name" content="Foundry Barbell Club">',
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    `<meta name="twitter:card" content="${canonical ? 'summary_large_image' : 'summary'}">`,
    `<meta name="twitter:title" content="${title}">`,
    `<meta name="twitter:description" content="${description}">`,
  ]

  if (canonical) {
    const url = escapeHtml(canonical)
    const image = escapeHtml(new URL('/social-card.jpg', canonical).href)
    const imageAlt =
      'Símbolo do Foundry Barbell Club ao lado do slogan Forje fibra que resiste ao tempo.'
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Foundry Barbell Club',
      url: canonical,
      description,
      inLanguage: 'pt-BR',
      publisher: {
        '@type': 'Organization',
        '@id': canonical + '#club',
        name: 'Foundry Barbell Club',
        url: canonical,
      },
    }

    tags.push(
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${image}">`,
      '<meta property="og:image:type" content="image/jpeg">',
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      `<meta property="og:image:alt" content="${imageAlt}">`,
      `<meta name="twitter:image" content="${image}">`,
      `<meta name="twitter:image:alt" content="${imageAlt}">`,
      `<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>`,
    )
  }

  const robots = 'User-agent: *\nAllow: /\n'
  return {
    html: html.replace(
      '</head>',
      `  ${tags.join('\n    ')}
  </head>`,
    ),
    robots: indexable ? robots + `Sitemap: ${canonical}sitemap.xml\n` : robots,
    sitemap: indexable
      ? `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(canonical)}</loc></url></urlset>
`
      : null,
  }
}
