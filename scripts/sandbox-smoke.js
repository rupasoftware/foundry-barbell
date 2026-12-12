import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { setTimeout } from 'node:timers/promises'

const origin = new URL(process.argv[2] || 'http://127.0.0.1:4174').origin
assert.ok(origin.startsWith('http://127.0.0.1:'), 'Use a local Pages process with Sandbox bindings')

const email = 'release-check-' + randomUUID().slice(0, 8) + '@example.com'
const reservation = {
  name: 'Foundry Sandbox smoke test',
  email,
  plan: 0,
  track: 0,
  coach: 0,
  window: 0,
}

const post = (path, data) =>
  fetch(origin + '/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: origin },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15000),
  })
const first = await post('reservation', reservation)
assert.equal(first.status, 201, 'Sandbox reservation')
const receipt = await first.json()
assert.match(receipt.reference, /^FBC-1984-[A-F0-9]{8}$/)
const repeated = await post('reservation', reservation)
assert.equal(repeated.status, 201, 'Repeated reservation')
assert.deepEqual(await repeated.json(), receipt)
let newsletter = await post('newsletter', { email })
const retryAfter = Number(newsletter.headers.get('retry-after'))
if (newsletter.status === 503 && retryAfter > 0 && retryAfter <= 60) {
  console.log('Sandbox is throttling sends. Retrying the newsletter after', retryAfter, 'seconds.')
  await setTimeout(retryAfter * 1000)
  newsletter = await post('newsletter', { email })
}
assert.equal(newsletter.status, 204, 'Sandbox newsletter')
assert.equal((await post('newsletter', { email })).status, 204, 'Repeated newsletter')
console.log(
  'Sandbox accepted both forms and the retried reservation returned the original reference.',
)
