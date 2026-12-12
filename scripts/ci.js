import { spawnSync } from 'node:child_process'
import { rmSync } from 'node:fs'

const env = {
  ...process.env,
  CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV: 'false',
  WRANGLER_SEND_METRICS: 'false',
  VITE_SITE_URL: '',
  VITE_SITE_INDEXABLE: 'false',
  SITE_ENV: 'preview',
}

function npm(args, overrides = {}, failFast = true) {
  const result = spawnSync(process.execPath, [process.env.npm_execpath, ...args], {
    env: { ...env, ...overrides },
    stdio: 'inherit',
  })
  if (result.error) throw result.error
  const status = result.status ?? 1
  if (failFast && status !== 0) process.exit(status)
  return status
}

const profile = process.argv[2]
if (profile && !['checks', 'lighthouse'].includes(profile)) {
  throw new Error('Valid CI profiles: checks or lighthouse')
}
if (!profile || profile === 'checks') {
  npm(['audit', '--audit-level=low'])
  for (const task of [
    'lint',
    'format:check',
    'typecheck',
    'test:unit',
    'test:integration',
    'build',
    'test:quality',
  ]) {
    npm(['run', task])
  }

  const production = {
    SITE_ENV: 'production',
    VITE_SITE_URL: 'https://foundry-barbell.example',
    VITE_SITE_INDEXABLE: 'true',
  }
  npm(['run', 'build'], production)
  npm(['run', 'test:quality'], production)
  npm(['run', 'test:e2e', '--', '--reporter=list,junit'], {
    PLAYWRIGHT_JUNIT_OUTPUT_FILE: 'test-results/junit.xml',
    CI: 'true',
  })
}

if (!profile || profile === 'lighthouse') {
  const results = []
  for (const device of ['mobile', 'desktop']) {
    rmSync('.lighthouseci', { recursive: true, force: true })
    results.push(npm(['run', 'lighthouse'], { LHCI_DEVICE: device }, false))
  }
  if (results.some(Boolean)) process.exitCode = 1
}
