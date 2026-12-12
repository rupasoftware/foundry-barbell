const { chromium } = require('playwright')

const desktop = process.env.LHCI_DEVICE === 'desktop'
const device = desktop ? 'desktop' : 'mobile'
const median = { aggregationMethod: 'median' }

module.exports = {
  ci: {
    collect: {
      startServerCommand: 'npm run preview',
      startServerReadyPattern: 'Ready on',
      startServerReadyTimeout: 30000,
      url: ['http://127.0.0.1:4174/'],
      numberOfRuns: 3,
      chromePath: chromium.executablePath(),
      settings: {
        ...(desktop && { preset: 'desktop' }),
        chromeFlags: '--headless --no-sandbox --disable-dev-shm-usage',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { ...median, minScore: 0.95 }],
        'categories:accessibility': ['error', { ...median, minScore: 0.95 }],
        'categories:best-practices': ['error', { ...median, minScore: 0.95 }],
        'categories:seo': ['error', { ...median, minScore: 0.95 }],
        'largest-contentful-paint': ['error', { ...median, maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { ...median, maxNumericValue: 0.1 }],
      },
    },
    upload: { target: 'filesystem', outputDir: 'test-results/lighthouse/' + device },
  },
}
