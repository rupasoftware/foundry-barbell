import { coaches, hours, plans, tracks } from '../../src/domains/home/data/content.js'
import messages from '../../src/app/i18n/locales/pt-BR.json' with { type: 'json' }
import { createMailtrapSender, readMailConfig } from './adapters/mailtrap.js'

const maxBodyBytes = 8192
const rateWindowMs = 60_000
const rateLimit = 8
const maxRateEntries = 1024

function respond(status, data = null, extraHeaders = {}) {
  const headers = { 'Cache-Control': 'no-store', ...extraHeaders }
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
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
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

function bookingMessage(submission, reference) {
  const { name, email, phone, notes, plan, track, coach, window } = submission
  const planName = plans[plan].name
  const trackName = messages.tracks[tracks[track].title.split('.')[1]]
  const timeWindow = messages.hours[hours[window].split('.')[1]]

  return {
    replyTo: email,
    subject: 'Foundry Barbell | Solicitação de reserva ' + reference,
    text: [
      'Referência: ' + reference,
      'Nome: ' + name,
      'E-mail: ' + email,
      'Telefone: ' + (phone || 'Não informado'),
      'Plano: ' + planName,
      'Ciclo: ' + trackName,
      'Treinador: ' + coaches[coach].name,
      'Horário: ' + timeWindow,
      'Observações: ' + (notes || 'Nenhuma'),
    ].join('\n'),
  }
}

export function createSubmissionHandler(kind, createSender = createMailtrapSender) {
  const clients = new Map()

  function allowClient(ip) {
    const now = Date.now()
    for (const [address, entry] of clients) {
      if (entry.expiresAt <= now) clients.delete(address)
    }

    const entry = clients.get(ip)
    if (entry) {
      if (entry.count >= rateLimit) return false
      entry.count += 1
      return true
    }

    if (clients.size >= maxRateEntries) return false
    clients.set(ip, { count: 1, expiresAt: now + rateWindowMs })
    return true
  }

  return async ({ request, env, clientAddress }) => {
    if (request.method !== 'POST') return respond(405, null, { Allow: 'POST' })

    const origin = request.headers.get('origin')
    const publicOrigin = URL.parse(env.SUBMISSIONS_PUBLIC_ORIGIN || '')?.origin
    if (
      request.headers.get('sec-fetch-site') === 'cross-site' ||
      (origin && origin !== new URL(request.url).origin && origin !== publicOrigin)
    ) {
      return respond(403)
    }

    const contentType = request.headers.get('content-type')?.split(';')[0].trim()
    if (contentType !== 'application/json') return respond(415)

    const { data, status } = await readPayload(request)
    if (status) return respond(status)

    const submission = parseSubmission(kind, data)
    if (!submission) return respond(400)

    const config = readMailConfig(env)
    if (!config) return respond(503)

    if (!allowClient(clientAddress || 'local')) {
      return respond(429, null, { 'Retry-After': '60' })
    }

    const reference =
      kind === 'reservation' ? 'FBC-1984-' + crypto.randomUUID().slice(0, 8).toUpperCase() : null
    const message = reference
      ? bookingMessage(submission, reference)
      : {
          replyTo: submission.email,
          subject: 'Foundry Barbell | Solicitação de inscrição na newsletter',
          text: 'Interesse em receber o boletim semanal: ' + submission.email,
        }

    try {
      const sent = await createSender(config)(message)
      if (!sent) return respond(502)
      return reference ? respond(201, { reference }) : respond(204)
    } catch {
      return respond(502)
    }
  }
}
