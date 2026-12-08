import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createSubmissionMiddleware } from '../../server/submissions/http.js'
import { createMailtrapSender } from '../../server/submissions/adapters/mailtrap.js'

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

async function createRuntime(t, { bindings = env, status = 200 } = {}) {
  const deliveries = []
  const middleware = createSubmissionMiddleware(bindings, (config) => {
    class TestClient {
      constructor(options) {
        assert.equal(options.token, env.MAILTRAP_API_TOKEN)
        assert.equal(options.sandbox, true)
        assert.equal(options.sandboxId, 42)
      }

      async send(message) {
        deliveries.push(message)
        return { success: status === 200 }
      }
    }
    return createMailtrapSender(config, TestClient)
  })
  const server = createServer((request, response) => middleware(request, response, () => response.writeHead(404).end()))
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => new Promise((resolve) => server.close(resolve)))
  const origin = 'http://127.0.0.1:' + server.address().port
  const get = (kind) => fetch(origin + '/api/' + kind)
  const post = (kind, payload, headers = {}) => fetch(origin + '/api/' + kind, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin, ...headers },
    body: JSON.stringify(payload),
  })

  return { get, post, deliveries }
}

test('Node reservations use the Mailtrap adapter and return a server-generated reference', async (t) => {
  const { post, deliveries } = await createRuntime(t)
  const response = await post('reservation', reservation)

  assert.equal(response.status, 201)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  const { reference } = await response.json()
  assert.match(reference, /^FBC-1984-[A-F0-9]{8}$/)
  assert.equal(deliveries.length, 1)

  const [message] = deliveries
  assert.equal(message.from.email, env.CONTACT_EMAIL_FROM)
  assert.deepEqual(message.to, [{ email: env.CONTACT_EMAIL_TO }])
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
  assert.deepEqual(deliveries[0].to, [{ email: env.CONTACT_EMAIL_TO }])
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
