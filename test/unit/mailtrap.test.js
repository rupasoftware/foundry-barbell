import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMailtrapSender, readMailConfig } from '../../server/submissions/adapters/mailtrap.js'

const origin = 'https://foundry.example'
const production = {
  MAILTRAP_MODE: 'production',
  MAILTRAP_ENABLE_PRODUCTION: 'true',
  MAILTRAP_API_TOKEN: 'test-only-token',
  MAILTRAP_FROM_EMAIL: 'site@example.com',
  MAILTRAP_TO_EMAIL: 'club@example.com',
  SUBMISSIONS_ENV: 'production',
  SUBMISSIONS_PUBLIC_ORIGIN: origin,
}

test('transactional mode requires explicit production bindings and the configured request origin', () => {
  assert.equal(readMailConfig(production, origin).url, 'https://send.api.mailtrap.io/api/send')
  for (const bindings of [
    { MAILTRAP_ENABLE_PRODUCTION: 'false' },
    { SUBMISSIONS_ENV: 'preview' },
    { SUBMISSIONS_PUBLIC_ORIGIN: origin + '/incorrect' },
    { MAILTRAP_INBOX_ID: '42' },
    { MAILTRAP_FROM_EMAIL: 'invalid' },
  ]) {
    assert.equal(readMailConfig({ ...production, ...bindings }, origin), null)
  }
  assert.equal(readMailConfig(production, 'https://demo.foundry.example'), null)
})

test('a provider timeout is distinguished from a rejected delivery', async (t) => {
  t.mock.method(AbortSignal, 'timeout', () => AbortSignal.abort())
  const send = createMailtrapSender(readMailConfig(production, origin), async (_url, options) => {
    options.signal.throwIfAborted()
  })
  assert.deepEqual(await send({}), { status: 504, code: 'timeout' })
})
