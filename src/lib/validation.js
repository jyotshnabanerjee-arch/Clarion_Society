export function isHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false
  try {
    const url = new URL(value.trim())
    return ['http:', 'https:'].includes(url.protocol) && Boolean(url.hostname)
  } catch {
    return false
  }
}

export function parseSourceLines(value) {
  const lines = String(value ?? '').split(/\r?\n/).map(line => line.trim()).filter(Boolean)
  if (!lines.length) throw new Error('Add at least one source URL.')
  if (lines.length > 20) throw new Error('Add no more than 20 source URLs.')
  const seen = new Set()
  return lines.map(line => {
    if (line.length > 2048 || !isHttpUrl(line)) throw new Error('Only valid HTTP or HTTPS source URLs are accepted.')
    const url = new URL(line).toString()
    if (seen.has(url)) throw new Error('Remove duplicate source URLs.')
    seen.add(url)
    return { url }
  })
}

export function formatSourceLines(sources) {
  return (Array.isArray(sources) ? sources : [])
    .map(source => typeof source === 'string' ? source : source?.url || '')
    .map(value => value.trim())
    .filter(Boolean)
    .join('\n')
}

export function validateContactPayload(payload) {
  const name = String(payload?.name ?? '').trim()
  const email = String(payload?.email ?? '').trim()
  const subject = String(payload?.subject ?? '').trim()
  const message = String(payload?.message ?? '').trim()
  if (name.length < 1 || name.length > 100) return 'Name must contain between 1 and 100 characters.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return 'Enter a valid email address.'
  if (subject.length < 3 || subject.length > 140) return 'Subject must contain between 3 and 140 characters.'
  if (message.length < 10 || message.length > 3000) return 'Message must contain between 10 and 3,000 characters.'
  return null
}
