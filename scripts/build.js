import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { URL, fileURLToPath, pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { build, loadEnv } from 'vite'
import { createSeoFiles, publicationOrigin } from './seo.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const config = loadEnv('production', root, 'VITE_SITE_')
const origin = publicationOrigin(config.VITE_SITE_URL)
const dist = new URL('../dist/', import.meta.url)
const temporaryDirectory = await mkdtemp(join(root, 'node_modules', '.foundry-render-'))

try {
  await build({ root })
  await build({
    root,
    build: {
      ssr: 'src/app/entry-server.js',
      outDir: temporaryDirectory,
      copyPublicDir: false,
    },
  })

  const { render } = await import(pathToFileURL(join(temporaryDirectory, 'entry-server.js')).href)
  const template = await readFile(new URL('index.html', dist), 'utf8')
  const appHtml = await render()
  const html = template.replace('<div id="app"></div>', () => `<div id="app">${appHtml}</div>`)
  if (html === template) throw new Error('Could not find the root element for pre-rendering')

  const seo = createSeoFiles(html, origin)
  await Promise.all([
    writeFile(new URL('index.html', dist), seo.html),
    writeFile(new URL('robots.txt', dist), seo.robots),
    ...(seo.sitemap ? [writeFile(new URL('sitemap.xml', dist), seo.sitemap)] : []),
  ])
} finally {
  await rm(temporaryDirectory, { recursive: true })
}
