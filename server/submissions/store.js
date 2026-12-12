const limit = 8
const globalLimit = 120
const windowMs = 60_000
const duplicateMs = 15 * windowMs

async function fingerprint(secret, value) {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(value))
  return Array.from(new Uint8Array(signature), (byte) => byte.toString(16).padStart(2, '0')).join(
    '',
  )
}

export function createD1Store(database, secret) {
  return {
    fingerprint: (value) => fingerprint(secret, value),
    async allow(client) {
      const now = Date.now()
      const deadline = now + windowMs
      const counter = (key, max) =>
        database
          .prepare(
            `INSERT INTO submission_limits (key, count, expires) VALUES (?, 1, ?)
         ON CONFLICT(key) DO UPDATE SET
           count = CASE WHEN expires <= ? THEN 1 ELSE count + 1 END,
           expires = CASE WHEN expires <= ? THEN excluded.expires ELSE expires END
         WHERE expires <= ? OR count < ?
         RETURNING count`,
          )
          .bind(key, deadline, now, now, now, max)
      if (!(await counter(client, limit).first())) return false
      return Boolean(await counter('global', globalLimit).first())
    },
    async claim(key, reference) {
      const now = Date.now()
      const [created, existing] = await database.batch([
        database
          .prepare(
            `INSERT INTO submission_claims (key, reference, expires) VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET reference = excluded.reference, expires = excluded.expires, sent = 0
           WHERE expires <= ? RETURNING reference`,
          )
          .bind(key, reference, now + duplicateMs, now),
        database.prepare('SELECT reference, sent FROM submission_claims WHERE key = ?').bind(key),
        database.prepare('DELETE FROM submission_claims WHERE expires <= ?').bind(now),
        database.prepare('DELETE FROM submission_limits WHERE expires <= ?').bind(now),
      ])
      return created.results.length ? null : existing.results[0]
    },
    async finish(key, sent) {
      if (sent) {
        await database
          .prepare('UPDATE submission_claims SET sent = 1 WHERE key = ?')
          .bind(key)
          .run()
      } else {
        await database.prepare('DELETE FROM submission_claims WHERE key = ?').bind(key).run()
      }
    },
  }
}
