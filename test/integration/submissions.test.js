import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { pagesSubmission } from '../../server/submissions/handler.js'
import { createMailtrapSender } from '../../server/submissions/adapters/mailtrap.js'

const env = {
  MAILTRAP_API_TOKEN: 'test-only-token',
  SUBMISSIONS_HASH_KEY: 'local-test-submission-fingerprint-secret',
  MAILTRAP_INBOX_ID: '42',
  MAILTRAP_FROM_EMAIL: 'site@example.com',
  MAILTRAP_TO_EMAIL: 'club@example.com',
}
const reservation = {
  name: 'Mateo Test',
  email: 'visitor@example.com',
  phone: '',
  notes: 'Morning training',
  plan: 0,
  track: 5,
  coach: 3,
  window: 1,
}

function createRuntime(t, { bindings = env, status = 200, onDelivery } = {}) {
  const deliveries = []
  const database = new DatabaseSync(':memory:')
  database.exec(
    readFileSync(new URL('../../migrations/0001_submissions.sql', import.meta.url), 'utf8'),
  )
  t.after(() => database.close())

  const d1 = {
    prepare(sql) {
      const statement = database.prepare(sql)
      return {
        bind(...args) {
          return {
            first: () => statement.get(...args),
            run: () => statement.run(...args),
            all: () => ({ results: statement.all(...args) }),
          }
        },
      }
    },
    batch(operations) {
      database.exec('BEGIN')
      try {
        const results = operations.map((operation) => operation.all())
        database.exec('COMMIT')
        return results
      } catch (error) {
        database.exec('ROLLBACK')
        throw error
      }
    },
  }
  const deliver = (config) =>
    createMailtrapSender(config, async (url, options) => {
      assert.equal(url, 'https://sandbox.api.mailtrap.io/api/send/42')
      assert.equal(options.method, 'POST')
      assert.equal(options.headers.Authorization, 'Bearer test-only-token')
      assert.equal(options.redirect, 'manual')
      assert.ok(options.signal instanceof AbortSignal)
      deliveries.push(JSON.parse(options.body))
      await onDelivery?.()
      return Response.json({ success: status === 200 }, { status })
    })
  const handlers = Object.fromEntries(
    ['reservation', 'newsletter'].map((kind) => [kind, pagesSubmission(kind, deliver)]),
  )
  const origin = 'https://foundry.example'
  const call = (kind, options) =>
    handlers[kind]({
      request: new Request(origin + '/api/' + kind, options),
      env: { ...bindings, SUBMISSIONS_DB: d1 },
    })
  const get = (kind) => call(kind, { method: 'GET' })
  const post = (kind, payload, headers = {}) =>
    call(kind, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, ...headers },
      body: JSON.stringify(payload),
    })

  return { get, post, deliveries }
}

test('Pages reservations use the Mailtrap adapter and return a server-generated reference', async (t) => {
  const { post, deliveries } = await createRuntime(t)
  const response = await post('reservation', reservation)

  assert.equal(response.status, 201)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const { reference } = await response.json()
  assert.match(reference, /^FBC-1984-[A-F0-9]{8}$/)
  assert.equal(deliveries.length, 1)

  const [message] = deliveries
  assert.equal(message.from.email, env.MAILTRAP_FROM_EMAIL)
  assert.deepEqual(message.to, [{ email: env.MAILTRAP_TO_EMAIL }])
  assert.equal(message.reply_to.email, reservation.email)
  assert.ok(message.subject.includes(reference))
  assert.ok(message.text.includes('Foundry Private'))
  assert.ok(message.text.includes('Hipertrofia clássica'))
  assert.ok(message.text.includes('Clara Lindqvist'))
  assert.ok(message.html.includes(reference))
  assert.ok(message.html.includes('Hipertrofia clássica'))
  const [logo] = message.attachments
  assert.equal(logo.disposition, 'inline')
  assert.equal(logo.type, 'image/png')
  assert.ok(message.html.includes(`src="cid:${logo.content_id}"`))
})

test('reservation emails escape submitted markup in HTML and keep it as plain text', async (t) => {
  const { post, deliveries } = await createRuntime(t)
  const notes = '<img src=x onerror=alert(1)>\nSegunda linha'
  assert.equal((await post('reservation', { ...reservation, notes })).status, 201)
  const [{ html, text }] = deliveries
  assert.ok(text.includes(notes))
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;<br>Segunda linha'))
  assert.doesNotMatch(html, /<img src=x/)
})

test('newsletter requests go to the team with the visitor as reply-to', async (t) => {
  const { post, deliveries } = await createRuntime(t)
  const response = await post('newsletter', { email: reservation.email, to: 'ignored@example.com' })

  assert.equal(response.status, 204)
  assert.equal(deliveries.length, 1)
  assert.deepEqual(deliveries[0].to, [{ email: env.MAILTRAP_TO_EMAIL }])
  assert.equal(deliveries[0].reply_to.email, reservation.email)
  assert.ok(deliveries[0].html.includes(reservation.email))
  assert.ok(deliveries[0].text.includes(reservation.email))
})

test('invalid choices, large payloads, wrong methods, and cross-origin requests never send mail', async (t) => {
  const { post, get, deliveries } = await createRuntime(t)

  assert.equal((await post('reservation', { ...reservation, track: 99 })).status, 400)
  assert.equal((await post('newsletter', { email: 'invalid' })).status, 400)
  assert.equal((await post('newsletter', { ...reservation, notes: 'x'.repeat(9000) })).status, 413)
  assert.equal(
    (await post('newsletter', reservation, { Origin: 'https://other.example' })).status,
    403,
  )
  assert.equal(
    (await post('newsletter', reservation, { 'Content-Type': 'text/plain' })).status,
    415,
  )
  assert.equal((await get('newsletter')).status, 405)
  assert.equal(deliveries.length, 0)
})

test('missing configuration and provider failures never report a successful submission', async (t) => {
  const unconfigured = await createRuntime(t, { bindings: {} })
  assert.equal((await unconfigured.post('newsletter', reservation)).status, 503)
  assert.equal(unconfigured.deliveries.length, 0)

  const offline = await createRuntime(t, { status: 502 })
  assert.equal((await offline.post('reservation', reservation)).status, 502)
  assert.equal(offline.deliveries.length, 1)
})

test('concurrent retries send once and replay the original reference', async (t) => {
  const deliveryStarted = Promise.withResolvers()
  const releaseDelivery = Promise.withResolvers()
  const { post, deliveries } = createRuntime(t, {
    onDelivery: () => {
      deliveryStarted.resolve()
      return releaseDelivery.promise
    },
  })
  const pending = post('reservation', reservation)
  await deliveryStarted.promise
  try {
    assert.equal((await post('reservation', reservation)).status, 409)
  } finally {
    releaseDelivery.resolve()
  }
  const first = await (await pending).json()
  const replay = await post('reservation', reservation)
  assert.equal(replay.status, 201)
  assert.deepEqual(await replay.json(), first)
  assert.equal(deliveries.length, 1)
})

test('rejects a filled honeypot and limits traffic across both endpoints', async (t) => {
  const { post, deliveries } = createRuntime(t)
  assert.equal((await post('newsletter', { ...reservation, website: 'bot' })).status, 400)
  for (let count = 0; count < 8; count++) {
    assert.equal(
      (await post('newsletter', { email: 'visitor' + count + '@example.com' })).status,
      204,
    )
  }
  const limited = await post('reservation', reservation)
  assert.equal(limited.status, 429)
  assert.equal(limited.headers.get('retry-after'), '60')
  assert.equal(deliveries.length, 8)
})

test('provider authentication and quota errors release the claim for explicit retries', async (t) => {
  for (const status of [401, 403, 429]) {
    const { post, deliveries } = createRuntime(t, { status })
    const result = await post('newsletter', reservation)
    assert.equal(result.status, 503)
    if (status === 429) assert.equal(result.headers.get('retry-after'), '60')
    assert.equal((await post('newsletter', reservation)).status, 503)
    assert.equal(deliveries.length, 2)
  }
})

test('an ambiguous provider failure prevents resending during the duplicate window', async (t) => {
  const { post, deliveries } = createRuntime(t, { status: 502 })
  assert.equal((await post('newsletter', reservation)).status, 502)
  assert.equal((await post('newsletter', reservation)).status, 409)
  assert.equal(deliveries.length, 1)
})
