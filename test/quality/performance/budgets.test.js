import { URL } from 'node:url'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { test } from 'node:test'
import { gzipSync } from 'node:zlib'

const assets = new URL('../../../dist/assets/', import.meta.url)

test('built JavaScript and CSS stay within byte budgets', async () => {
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
})
