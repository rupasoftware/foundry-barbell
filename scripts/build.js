import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { URL, fileURLToPath, pathToFileURL } from 'node:url'
import { join } from 'node:path'
import { build, loadEnv } from 'vite'
import { createSeoFiles, sitePublication } from './seo.js'

const root = fileURLToPath(new URL('../', import.meta.url))
const config = loadEnv('production', root, ['VITE_SITE_', 'SITE_ENV', 'CF_PAGES'])
const publication = sitePublication(config)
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
  const rendered = template.replace('<div id="app"></div>', () => `<div id="app">${appHtml}</div>`)
  if (rendered === template) throw new Error('Could not find the root element for pre-rendering')

  const assets = await readdir(new URL('assets/', dist))
  const heroFonts = assets.filter((name) =>
    /^(oswald-latin-700-normal|lora-latin-500-italic|material-icons)-.+\.woff2$/.test(name),
  )
  const preload = heroFonts.map(
    (name) =>
      `  <link rel="preload" href="/assets/${name}" as="font" type="font/woff2" crossorigin>`,
  )
  const html = rendered.replace('</head>', `${preload.join('\n')}\n  </head>`)

  const seo = createSeoFiles(html, publication)
  const headers = await readFile(new URL('_headers', dist), 'utf8')
  await Promise.all([
    writeFile(new URL('index.html', dist), seo.html),
    writeFile(new URL('robots.txt', dist), seo.robots),
    ...(publication.indexable
      ? []
      : [
          writeFile(
            new URL('_headers', dist),
            headers.replace('/*\n', '/*\n  X-Robots-Tag: noindex, follow\n'),
          ),
        ]),
    ...(seo.sitemap ? [writeFile(new URL('sitemap.xml', dist), seo.sitemap)] : []),
  ])
} finally {
  await rm(temporaryDirectory, { recursive: true })
}
