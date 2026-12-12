import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSeoFiles, publicationOrigin, sitePublication } from '../../scripts/seo.js'

const document = '<head><title>Foundry</title><meta name="description" content="Treino"></head>'

test('publication accepts a normalized HTTPS origin and rejects invalid deployment URLs', () => {
  assert.equal(publicationOrigin(undefined), null)
  assert.equal(publicationOrigin('  '), null)
  assert.equal(publicationOrigin('https://FOUNDRY.example/'), 'https://foundry.example')

  for (const url of [
    'http://foundry.example',
    'https://foundry.example/foundry',
    'https://foundry.example/?preview=true',
    'https://foundry.example/#booking',
    'https://user:password@foundry.example',
  ]) {
    assert.throws(() => publicationOrigin(url), /HTTPS origin/)
  }
})

test('preview builds opt out of indexing and omit publication URLs', () => {
  const { html, robots, sitemap } = createSeoFiles(document, sitePublication({}))
  assert.match(html, /content="noindex, follow"/)
  assert.doesNotMatch(html, /rel="canonical"|og:url|og:image|application\/ld\+json/)
  assert.doesNotMatch(robots, /Sitemap:/)
  assert.equal(sitemap, null)
})

test('public builds use the same canonical URL in metadata, schema and sitemap', () => {
  const { html, robots, sitemap } = createSeoFiles(
    document,
    sitePublication({
      VITE_SITE_URL: 'https://foundry.example',
      VITE_SITE_INDEXABLE: 'true',
      SITE_ENV: 'production',
    }),
  )
  assert.match(html, /content="index, follow"/)
  assert.ok(html.includes('<link rel="canonical" href="https://foundry.example/">'))
  assert.match(html, /name="twitter:card" content="summary_large_image"/)
  assert.ok(html.includes('property="og:image" content="https://foundry.example/social-card.jpg"'))
  assert.ok(html.includes('name="twitter:image" content="https://foundry.example/social-card.jpg"'))
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  assert.equal(schema.url, 'https://foundry.example/')
  assert.equal(schema.inLanguage, 'pt-BR')
  assert.equal(schema.description, 'Treino')
  assert.ok(robots.includes('Sitemap: https://foundry.example/sitemap.xml'))
  assert.ok(sitemap.includes('<loc>https://foundry.example/</loc>'))
})

test('a preview with an HTTPS origin retains share metadata and opts out of indexing', () => {
  const publication = sitePublication({
    VITE_SITE_URL: 'https://preview.foundry.example',
    VITE_SITE_INDEXABLE: 'false',
  })
  const { html, robots, sitemap } = createSeoFiles(document, publication)
  assert.match(html, /content="noindex, follow"/)
  assert.ok(html.includes('rel="canonical" href="https://preview.foundry.example/"'))
  assert.ok(html.includes('https://preview.foundry.example/social-card.jpg'))
  assert.doesNotMatch(robots, /Sitemap:/)
  assert.equal(sitemap, null)

  assert.throws(() => sitePublication({ VITE_SITE_INDEXABLE: 'yes' }), /true or false/)
  assert.throws(() => sitePublication({ VITE_SITE_INDEXABLE: 'true' }), /VITE_SITE_URL is required/)
})

test('a preview origin is never sufficient to enable indexing', () => {
  const production = {
    VITE_SITE_URL: 'https://foundry.example',
    VITE_SITE_INDEXABLE: 'true',
    SITE_ENV: 'production',
  }
  assert.equal(sitePublication({ VITE_SITE_URL: production.VITE_SITE_URL }).indexable, false)
  assert.throws(() => sitePublication({ ...production, SITE_ENV: 'preview' }), /SITE_ENV/)
  assert.throws(
    () =>
      sitePublication({
        ...production,
        CF_PAGES: '1',
        CF_PAGES_BRANCH: 'feature',
      }),
    /preview branches/,
  )
  assert.throws(
    () => sitePublication({ ...production, VITE_SITE_URL: 'https://site.pages.dev' }),
    /custom domain/,
  )
})
