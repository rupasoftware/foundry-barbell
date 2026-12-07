import { URL } from 'node:url'
import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'

const assets = new URL('../../../dist/assets/', import.meta.url)

test('built JavaScript, CSS and social image stay within byte budgets', async () => {
  const files = await readdir(assets)

  for (const [extension, budget] of [
    ['.js', 75_000],
    ['.css', 8_000],
  ]) {
    const bundles = files.filter((name) => name.endsWith(extension))
    assert.ok(bundles.length > 0, `Missing ${extension} bundles`)
    const buffers = await Promise.all(bundles.map((name) => readFile(new URL(name, assets))))
    const bytes = buffers.reduce((sum, buffer) => sum + gzipSync(buffer).length, 0)
    assert.ok(bytes <= budget, `${extension}: ${bytes} gzip bytes exceeds ${budget}`)
  }

  const image = await stat(new URL('../../../dist/social-card.png', import.meta.url))
  assert.ok(image.size <= 150_000, `Social preview is ${image.size} bytes`)
})
