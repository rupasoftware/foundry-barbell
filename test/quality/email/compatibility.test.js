import assert from 'node:assert/strict'
import { test } from 'node:test'
import { auditEmail } from '@emailens/engine'
import { bookingMessage, newsletterMessage } from '../../../server/submissions/email.js'

const minimumScore = 95
const email = 'atleta@example.com'
const reservation = {
  name: 'Ana',
  email,
  phone: '',
  notes: '',
  plan: 0,
  track: 0,
  coach: 0,
  window: 0,
}
const reference = 'FBC-1984-ABC12345'
const templates = {
  reservation: bookingMessage(reservation, reference),
  'reservation with long notes': bookingMessage(
    { ...reservation, notes: '<strong>Treino</strong>\n' + 'a'.repeat(1900) },
    reference,
  ),
  newsletter: newsletterMessage({ email }),
}

for (const [name, { html, text }] of Object.entries(templates)) {
  test(`email compatibility for ${name}`, async (t) => {
    assert.ok(text.includes(email))
    const { compatibility } = await auditEmail(html, { targetingPolicy: 'strict' })
    const scores = Object.entries(compatibility.scores)
    assert.ok(scores.length > 0, 'Emailens returned no compatibility scores')
    t.diagnostic(
      `Lowest score: ${Math.min(...scores.map(([, result]) => result.score))}/100 across ${scores.length} clients`,
    )
    assert.deepEqual(
      scores
        .filter(([, { score }]) => !Number.isFinite(score) || score < minimumScore)
        .map(([client, { score }]) => `${client}: ${score}/100`),
      [],
      `Minimum compatibility score: ${minimumScore}/100 per client`,
    )
  })
}
