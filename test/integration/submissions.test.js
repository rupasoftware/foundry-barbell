import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Miniflare, convertV4MiniflareOptions } from 'miniflare'

const origin = 'https://foundry.example'
const env = {
  MAILTRAP_API_TOKEN: 'test-only-token',
  MAILTRAP_INBOX_ID: '42',
  CONTACT_EMAIL_FROM: 'site@example.com',
  CONTACT_EMAIL_TO: 'club@example.com',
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

function createRuntime(t, { bindings = env, status = 200 } = {}) {
  const deliveries = []
  const worker = new Miniflare(
    convertV4MiniflareOptions({
      modules: true,
      scriptPath: 'node_modules/.foundry-pages/index.js',
      compatibilityDate: '2026-12-06',
      compatibilityFlags: ['nodejs_compat'],
      bindings,
      outboundService: async (request) => {
        deliveries.push({
          url: request.url,
          auth: request.headers.get('authorization'),
          message: await request.json(),
        })
        return Response.json({ success: status === 200 }, { status })
      },
    }),
  )
  t.after(() => worker.dispose())

  const post = (kind, payload, headers = {}) =>
    worker.dispatchFetch(origin + '/api/' + kind, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: origin, ...headers },
      body: JSON.stringify(payload),
    })

  return { worker, post, deliveries }
}

test('Cloudflare reservations use the official SDK and return a server-generated reference', async (t) => {
  const { post, deliveries } = createRuntime(t)
  const response = await post('reservation', reservation)

  assert.equal(response.status, 201)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const { reference } = await response.json()
  assert.match(reference, /^FBC-1984-[A-F0-9]{8}$/)
  assert.equal(deliveries.length, 1)

  const [{ url, auth, message }] = deliveries
  assert.equal(url, 'https://sandbox.api.mailtrap.io/api/send/42')
  assert.equal(auth, 'Bearer test-only-token')
  assert.equal(message.from.email, env.CONTACT_EMAIL_FROM)
  assert.deepEqual(message.to, [{ email: env.CONTACT_EMAIL_TO }])
  assert.equal(message.reply_to.email, reservation.email)
  assert.ok(message.subject.includes(reference))
  assert.ok(message.text.includes('Foundry Private'))
  assert.ok(message.text.includes('Hipertrofia clássica'))
  assert.ok(message.text.includes('Clara Lindqvist'))
})

test('newsletter requests go to the team with the visitor as reply-to', async (t) => {
  const { post, deliveries } = createRuntime(t)
  const response = await post('newsletter', { email: reservation.email, to: 'ignored@example.com' })

  assert.equal(response.status, 204)
  assert.equal(deliveries.length, 1)
  assert.deepEqual(deliveries[0].message.to, [{ email: env.CONTACT_EMAIL_TO }])
  assert.equal(deliveries[0].message.reply_to.email, reservation.email)
})

test('invalid choices, large payloads, wrong methods, and cross-origin requests never send mail', async (t) => {
  const { post, worker, deliveries } = createRuntime(t)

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
  assert.equal((await worker.dispatchFetch(origin + '/api/newsletter')).status, 405)
  assert.equal(deliveries.length, 0)
})

test('missing configuration and provider failures never report a successful submission', async (t) => {
  const unconfigured = createRuntime(t, { bindings: {} })
  assert.equal((await unconfigured.post('newsletter', reservation)).status, 503)
  assert.equal(unconfigured.deliveries.length, 0)

  const offline = createRuntime(t, { status: 502 })
  assert.equal((await offline.post('reservation', reservation)).status, 502)
  assert.equal(offline.deliveries.length, 1)
})
