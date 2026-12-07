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

export function createSeoFiles(html, origin) {
  const title = html.match(/<title>([^<]+)<\/title>/)[1]
  const description = html.match(/<meta name="description" content="([^"]+)"/)[1]
  const canonical = origin ? origin + '/' : null

  const tags = [
    `<meta name="robots" content="${canonical ? 'index, follow' : 'noindex, follow'}">`,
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
    const image = url + 'social-card.png'
    const imageAlt = 'Emblema do Foundry Barbell Club e chamada para o treino de força'
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Foundry Barbell Club',
      url: canonical,
      inLanguage: 'pt-BR',
    }

    tags.push(
      `<link rel="canonical" href="${url}">`,
      `<meta property="og:url" content="${url}">`,
      `<meta property="og:image" content="${image}">`,
      '<meta property="og:image:width" content="1200">',
      '<meta property="og:image:height" content="630">',
      `<meta property="og:image:alt" content="${imageAlt}">`,
      `<meta name="twitter:image" content="${image}">`,
      `<meta name="twitter:image:alt" content="${imageAlt}">`,
      `<script type="application/ld+json">${JSON.stringify(schema)}</script>`,
    )
  }

  const robots = 'User-agent: *\nAllow: /\n'
  return {
    html: html.replace(
      '</head>',
      `  ${tags.join('\n    ')}
  </head>`,
    ),
    robots: canonical
      ? robots +
        `Sitemap: ${canonical}sitemap.xml
`
      : robots,
    sitemap: canonical
      ? `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${escapeHtml(canonical)}</loc></url></urlset>
`
      : null,
  }
}
