import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export function websiteLint({ vuePreset = 'essential', ignoredPaths = [] } = {}) {
  return [
    {
      ignores: [
        'dist/**',
        'test-results/**',
        'playwright-report/**',
        '.wrangler/**',
        '.lighthouseci/**',
        ...ignoredPaths,
      ],
    },
    js.configs.recommended,
    ...vue.configs['flat/' + vuePreset],
    {
      files: ['src/**/*.{js,mjs,cjs,vue}'],
      languageOptions: { globals: globals.browser },
    },
    {
      files: ['{functions,server}/**/*.js'],
      languageOptions: { globals: globals.worker },
    },
    {
      files: [
        '*.config.{js,mjs,cjs}',
        'lighthouserc.cjs',
        '{config,scripts,test}/**/*.{js,mjs,cjs}',
      ],
      languageOptions: { globals: globals.node },
    },
  ]
}
