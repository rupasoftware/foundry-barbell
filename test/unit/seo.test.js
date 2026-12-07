import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSeoFiles, publicationOrigin } from '../../scripts/seo.js'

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
  const { html, robots, sitemap } = createSeoFiles(document, null)
  assert.match(html, /content="noindex, follow"/)
  assert.doesNotMatch(html, /rel="canonical"|og:url|og:image|application\/ld\+json/)
  assert.doesNotMatch(robots, /Sitemap:/)
  assert.equal(sitemap, null)
})

test('public builds use the same canonical URL in metadata, schema and sitemap', () => {
  const { html, robots, sitemap } = createSeoFiles(document, 'https://foundry.example')
  assert.match(html, /content="index, follow"/)
  assert.ok(html.includes('<link rel="canonical" href="https://foundry.example/">'))
  assert.match(html, /name="twitter:card" content="summary"/)
  assert.doesNotMatch(html, /og:image|twitter:image/)
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
  assert.equal(schema.url, 'https://foundry.example/')
  assert.equal(schema.inLanguage, 'pt-BR')
  assert.ok(robots.includes('Sitemap: https://foundry.example/sitemap.xml'))
  assert.ok(sitemap.includes('<loc>https://foundry.example/</loc>'))
})
