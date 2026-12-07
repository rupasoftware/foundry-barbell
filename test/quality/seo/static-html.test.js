import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { URL, fileURLToPath } from 'node:url'
import { test } from 'node:test'
import { loadEnv } from 'vite'
import { publicationOrigin } from '../../../scripts/seo.js'

const root = fileURLToPath(new URL('../../../', import.meta.url))
const dist = new URL('../../../dist/', import.meta.url)
const read = (name) => readFileSync(new URL(name, dist), 'utf8')
const config = loadEnv('production', root, 'VITE_SITE_')
const origin = publicationOrigin(config.VITE_SITE_URL)

test('production HTML exposes the Portuguese landing page and working anchors without scripts', () => {
  const html = read('index.html')
  assert.match(html, /<html lang="pt-BR">/)
  assert.match(html, /<title>Foundry Barbell Club \| Treino/)
  assert.equal([...html.matchAll(/<meta name="description"/g)].length, 1)
  assert.equal([...html.matchAll(/<h1\b/g)].length, 1)
  const main = html.match(/<main>[\s\S]+?<\/main>/)?.[0]
  assert.ok(main?.includes('id="club"'))
  assert.ok(main?.includes('Forje fibra que resiste ao tempo.'))
  assert.match(html, /<footer\b/)
  assert.match(html, /property="og:locale" content="pt_BR"/)
  assert.match(html, /name="twitter:card"/)

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id))
  const anchors = [...html.matchAll(/\bhref="#([^"]+)"/g)].map(([, id]) => id)
  assert.ok(anchors.length > 0)
  for (const id of anchors) assert.ok(ids.has(id), `Missing section #${id}`)
})

test('crawler files and social metadata match the build environment', () => {
  const html = read('index.html')
  const robots = read('robots.txt')
  assert.match(read('404.html'), /content="noindex, follow"/)
  assert.ok(existsSync(new URL('favicon.svg', dist)))

  const image = readFileSync(new URL('social-card.png', dist))
  assert.equal(image.readUInt32BE(16), 1200)
  assert.equal(image.readUInt32BE(20), 630)

  if (origin) {
    const canonical = origin + '/'
    assert.match(html, /content="index, follow"/)
    assert.ok(html.includes(`rel="canonical" href="${canonical}"`))
    assert.ok(html.includes(`content="${canonical}social-card.png"`))
    assert.ok(robots.includes(`Sitemap: ${canonical}sitemap.xml`))
    assert.ok(read('sitemap.xml').includes(`<loc>${canonical}</loc>`))
  } else {
    assert.match(html, /content="noindex, follow"/)
    assert.doesNotMatch(html, /rel="canonical"/)
    assert.doesNotMatch(robots, /Sitemap:/)
    assert.equal(existsSync(new URL('sitemap.xml', dist)), false)
  }

  const files = readdirSync(dist, { recursive: true })
  assert.ok(files.every((file) => !/entry-server|\.env|prerender/.test(file)))
})

test('public build excludes Mailtrap bindings and private API implementation', () => {
  for (const file of readdirSync(dist, { recursive: true }).filter((name) =>
    /\.(html|js|json)$/.test(name),
  )) {
    assert.ok(!/MAILTRAP_API_TOKEN|sandbox\.api\.mailtrap\.io/.test(read(file)), file)
  }

  assert.deepEqual(JSON.parse(read('_routes.json')).include, [
    '/api/reservation',
    '/api/newsletter',
  ])
})
