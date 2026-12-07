import { Readable } from 'node:stream'
import { createSubmissionHandler } from './handler.js'

export function createSubmissionMiddleware(env, createSender) {
  const handlers = new Map([
    ['/api/reservation', createSubmissionHandler('reservation', createSender)],
    ['/api/newsletter', createSubmissionHandler('newsletter', createSender)],
  ])

  return async (request, response, next) => {
    const handler = handlers.get(request.url?.split('?')[0])
    if (!handler) return next()

    try {
      const trustedProxy = env.SUBMISSIONS_TRUST_PROXY === '1'
      const protocol = (trustedProxy && request.headers['x-forwarded-proto'] === 'https') ||
        request.socket.encrypted ? 'https' : 'http'
      const clientAddress = (trustedProxy && request.headers['x-real-ip']) ||
        request.socket.remoteAddress
      const url = new URL(request.url, protocol + '://' + request.headers.host)
      const body = ['GET', 'HEAD'].includes(request.method) ? undefined : Readable.toWeb(request)
      const result = await handler({
        request: new Request(url, { method: request.method, headers: request.headers, body, duplex: 'half' }),
        env,
        clientAddress,
      })
      response.writeHead(result.status, Object.fromEntries(result.headers))
      response.end(result.body ? Buffer.from(await result.arrayBuffer()) : undefined)
    } catch {
      if (!response.headersSent) response.writeHead(500, { 'Cache-Control': 'no-store' })
      response.end()
    }
  }
}
