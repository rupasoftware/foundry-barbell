import logoContent from './logo.js'
import { coaches, hours, plans, tracks } from '../../src/domains/home/data/content.js'
import messages from '../../src/app/i18n/locales/pt-BR.json' with { type: 'json' }

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const logo = {
  content: logoContent,
  filename: 'foundry-logo.png',
  type: 'image/png',
  disposition: 'inline',
  content_id: 'foundry-logo',
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => entities[character])
}

function renderValue(value) {
  return value
    .split(/(\S{32,})/u)
    .map((part, index) =>
      index % 2
        ? part
            .match(/.{1,24}/gu)
            .map(escapeHtml)
            .join('<wbr>')
        : escapeHtml(part),
    )
    .join('')
    .replace(/\r\n|\r|\n/g, '<br>')
}

function notification({ replyTo, title, subject, details }) {
  const rows = details
    .map(
      ([label, value]) => `
      <p style="margin:0 0 14px;line-height:1.5">
        <strong>${escapeHtml(label)}</strong><br>
        ${renderValue(value)}
      </p>`,
    )
    .join('')

  return {
    replyTo,
    subject: 'Foundry Barbell | ' + subject,
    text: [title, '', ...details.map(([label, value]) => `${label}: ${value}`)].join('\n'),
    attachments: [logo],
    html: `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(title)} | Foundry Barbell Club</title>
  </head>
  <body style="margin:0;background-color:#f3ecdc;color:#1c1b18;font-family:Arial,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(subject)}</div>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td align="center" style="padding:20px 12px">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#f8f4ea;border:2px solid #1c1b18">
            <tr>
              <td style="padding:12px 20px;background-color:#d4ab43;border-bottom:2px solid #1c1b18">
                <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td valign="middle" style="padding-right:12px">
                      <img src="cid:${logo.content_id}" alt="" width="56" height="56" style="display:block;border:0">
                    </td>
                    <td valign="middle" style="font-size:16px;font-weight:bold">Foundry Barbell Club</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 20px 6px;font-size:16px">
                <h1 style="margin:0 0 16px;color:#a33822;font-size:24px;line-height:1.25">${escapeHtml(title)}</h1>
                ${rows}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`,
  }
}

export function bookingMessage(submission, reference) {
  const { name, email, phone, notes, plan, track, coach, window } = submission

  return notification({
    replyTo: email,
    title: 'Solicitação de reserva',
    subject: 'Solicitação de reserva ' + reference,
    details: [
      ['Referência', reference],
      ['Nome', name],
      ['E-mail', email],
      ['Telefone', phone || 'Não informado'],
      ['Plano', plans[plan].name],
      ['Ciclo', messages.tracks[tracks[track].title.split('.')[1]]],
      ['Treinador', coaches[coach].name],
      ['Horário', messages.hours[hours[window].split('.')[1]]],
      ['Observações', notes || 'Nenhuma'],
    ],
  })
}

export function newsletterMessage({ email }) {
  return notification({
    replyTo: email,
    title: 'Solicitação de inscrição na newsletter',
    subject: 'Solicitação de inscrição na newsletter',
    details: [['E-mail informado', email]],
  })
}
