import js from '@eslint/js'
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
  { ignores: ['dist/**', 'test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  ...vue.configs['flat/essential'],
  {
    files: ['src/**/*.{js,vue}'],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['functions/**/*.js', 'server/**/*.js'],
    languageOptions: { globals: globals.worker },
  },
  {
    files: ['*.config.js', 'test/integration/**/*.js'],
    languageOptions: { globals: globals.node },
  },
]
