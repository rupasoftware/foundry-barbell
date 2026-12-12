import { isEmail } from '../validation.js'

export function readMailConfig(env, requestOrigin) {
  const mode = env.MAILTRAP_MODE?.trim() || 'sandbox'
  const token = env.MAILTRAP_API_TOKEN?.trim()
  const from = (env.MAILTRAP_FROM_EMAIL ?? env.CONTACT_EMAIL_FROM)?.trim()
  const to = (env.MAILTRAP_TO_EMAIL ?? env.CONTACT_EMAIL_TO)?.trim()
  const fromName = env.MAILTRAP_FROM_NAME?.trim() || 'Foundry Barbell Club'
  const inbox = env.MAILTRAP_INBOX_ID?.trim()

  if (!token || !isEmail(from) || !isEmail(to) || /[\r\n]/.test(fromName)) return null
  if (mode === 'sandbox' && /^[1-9]\d{0,15}$/.test(inbox ?? '')) {
    return { url: 'https://sandbox.api.mailtrap.io/api/send/' + inbox, token, from, to, fromName }
  }

  const origin = URL.parse(env.SUBMISSIONS_PUBLIC_ORIGIN || '')
  if (
    mode === 'production' &&
    env.MAILTRAP_ENABLE_PRODUCTION === 'true' &&
    env.SUBMISSIONS_ENV === 'production' &&
    origin?.protocol === 'https:' &&
    origin.href === origin.origin + '/' &&
    origin.origin === requestOrigin &&
    !origin.hostname.endsWith('.pages.dev') &&
    !inbox
  ) {
    return { url: 'https://send.api.mailtrap.io/api/send', token, from, to, fromName }
  }

  return null
}

export function createMailtrapSender(config, fetcher = fetch) {
  return async ({ replyTo, subject, text, html, attachments }) => {
    const signal = AbortSignal.timeout(8000)
    try {
      const response = await fetcher(config.url, {
        method: 'POST',
        redirect: 'manual',
        signal,
        headers: {
          Authorization: 'Bearer ' + config.token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: { email: config.from, name: config.fromName },
          to: [{ email: config.to }],
          reply_to: { email: replyTo },
          subject,
          text,
          html,
          attachments,
        }),
      })

      if (!response.ok) {
        await response.body?.cancel()
        if (response.status === 401 || response.status === 403)
          return { status: 503, retry: true, code: 'auth' }
        if (response.status === 429) return { status: 503, retry: true, code: 'quota' }
        return { status: 502, retry: response.status < 500, code: 'http_error' }
      }

      const result = await response.json()
      return result?.success === true
        ? { status: 200 }
        : { status: 502, code: 'unexpected_response' }
    } catch {
      return signal.aborted
        ? { status: 504, code: 'timeout' }
        : { status: 502, code: 'unavailable' }
    }
  }
}
