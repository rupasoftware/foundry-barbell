import { MailtrapClient } from 'mailtrap'

export function readMailConfig(env) {
  const mode = env.MAILTRAP_MODE?.trim() || 'sandbox'
  const token = env.MAILTRAP_API_TOKEN?.trim()
  const from = env.CONTACT_EMAIL_FROM?.trim()
  const to = env.CONTACT_EMAIL_TO?.trim()
  const inboxId = Number(env.MAILTRAP_INBOX_ID)

  if (!token || !from || !to || !['sandbox', 'sending'].includes(mode)) return null
  if (mode === 'sandbox' && (!Number.isSafeInteger(inboxId) || inboxId < 1)) return null

  return {
    from,
    to,
    options: mode === 'sandbox' ? { token, sandbox: true, sandboxId: inboxId } : { token },
  }
}

export function createMailtrapSender(config, Client = MailtrapClient) {
  const client = new Client(config.options)

  return async ({ replyTo, subject, text, html, attachments }) => {
    const result = await client.send({
      from: { email: config.from, name: 'Foundry Barbell Club' },
      to: [{ email: config.to }],
      reply_to: { email: replyTo },
      subject,
      text,
      html,
      attachments,
    })

    return result.success === true
  }
}
