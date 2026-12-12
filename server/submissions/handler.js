import { coaches, hours, plans, tracks } from '../../src/domains/home/data/content.js'
import { createMailtrapSender, readMailConfig } from './adapters/mailtrap.js'
import { bookingMessage, newsletterMessage } from './email.js'
import { createD1Store } from './store.js'
import { isEmail } from './validation.js'

const maxBodyBytes = 8192

function respond(status, data = null, extraHeaders = {}) {
  const headers = {
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Strict-Transport-Security': 'max-age=31536000',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
    'X-Robots-Tag': 'noindex',
    ...extraHeaders,
  }
  return data ? Response.json(data, { status, headers }) : new Response(null, { status, headers })
}

async function readPayload(request) {
  if (Number(request.headers.get('content-length')) > maxBodyBytes) return { status: 413 }
  if (!request.body) return { status: 400 }

  const reader = request.body.getReader()
  const buffer = new Uint8Array(maxBodyBytes)
  let size = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      if (size + value.length > buffer.length) {
        await reader.cancel()
        return { status: 413 }
      }

      buffer.set(value, size)
      size += value.length
    }

    return { data: JSON.parse(new TextDecoder().decode(buffer.subarray(0, size))) }
  } catch {
    return { status: 400 }
  } finally {
    reader.releaseLock()
  }
}

function parseSubmission(kind, payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) return null

  const email = typeof payload.email === 'string' ? payload.email.trim() : ''
  if (!isEmail(email) || (payload.website !== undefined && payload.website !== '')) return null
  if (kind === 'newsletter') return { email }

  const name = typeof payload.name === 'string' ? payload.name.trim() : ''
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : ''
  const notes = typeof payload.notes === 'string' ? payload.notes.trim() : ''
  if (!name || name.length > 120 || phone.length > 40 || notes.length > 2000) return null

  const choices = { plan: plans, track: tracks, coach: coaches, window: hours }
  for (const [field, options] of Object.entries(choices)) {
    const index = payload[field]
    if (!Number.isInteger(index) || index < 0 || index >= options.length) return null
  }

  return {
    name,
    email,
    phone,
    notes,
    plan: payload.plan,
    track: payload.track,
    coach: payload.coach,
    window: payload.window,
  }
}

export function pagesSubmission(kind, createSender = createMailtrapSender) {
  return async ({ request, env }) => {
    if (request.method !== 'POST') return respond(405, null, { Allow: 'POST' })

    const origin = request.headers.get('origin')
    const requestOrigin = new URL(request.url).origin
    if (
      request.headers.get('sec-fetch-site') === 'cross-site' ||
      (origin && origin !== requestOrigin)
    ) {
      return respond(403)
    }

    const contentType = request.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
    if (contentType !== 'application/json') return respond(415)
    const { data, status } = await readPayload(request)
    if (status) return respond(status)

    const submission = parseSubmission(kind, data)
    if (!submission) return respond(400)

    const config = readMailConfig(env, requestOrigin)
    const secret = env.SUBMISSIONS_HASH_KEY?.trim()
    if (!config || !env.SUBMISSIONS_DB || !secret || secret.length < 32) return respond(503)

    try {
      const store = createD1Store(env.SUBMISSIONS_DB, secret)
      const client = await store.fingerprint(
        'ip:' + (request.headers.get('cf-connecting-ip') || 'local'),
      )
      if (!(await store.allow(client))) return respond(429, null, { 'Retry-After': '60' })

      const normalized = { ...submission, email: submission.email.toLowerCase() }
      const key = await store.fingerprint(kind + ':' + JSON.stringify(normalized))
      const reference =
        kind === 'reservation' ? 'FBC-1984-' + crypto.randomUUID().slice(0, 8).toUpperCase() : null
      const existing = await store.claim(key, reference)
      if (existing) {
        if (!existing.sent) return respond(409, null, { 'Retry-After': '60' })
        return existing.reference ? respond(201, { reference: existing.reference }) : respond(204)
      }

      const message = reference
        ? bookingMessage(submission, reference)
        : newsletterMessage(submission)
      const result = await createSender(config)(message)
      if (result.status !== 200) {
        if (result.retry) await store.finish(key, false)
        console.warn('Mailtrap delivery status', result.code)
        return respond(result.status, null, result.code === 'quota' ? { 'Retry-After': '60' } : {})
      }

      await store.finish(key, true)
      return reference ? respond(201, { reference }) : respond(204)
    } catch {
      console.error('Submission processing failed')
      return respond(503)
    }
  }
}
