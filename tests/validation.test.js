import test from 'node:test'
import assert from 'node:assert/strict'
import { formatSourceLines, isHttpUrl, parseSourceLines, validateContactPayload } from '../src/lib/validation.js'

test('source lists round-trip through the editor without corrupting line breaks', () => {
  const sources = [{ url: 'https://example.org/one' }, { url: 'https://example.org/two' }]
  assert.deepEqual(parseSourceLines(formatSourceLines(sources)), sources)
})

test('source parser accepts CRLF and trims blank lines', () => {
  assert.deepEqual(parseSourceLines('  https://example.org/a  \r\n\r\nhttps://example.org/b '), [
    { url: 'https://example.org/a' },
    { url: 'https://example.org/b' },
  ])
})

test('source parser rejects unsafe and malformed protocols', () => {
  assert.equal(isHttpUrl('javascript:alert(1)'), false)
  assert.equal(isHttpUrl('not a url'), false)
  assert.throws(() => parseSourceLines('javascript:alert(1)'), /HTTP or HTTPS/)
})

test('source parser rejects duplicates and more than twenty links', () => {
  assert.throws(() => parseSourceLines('https://example.org/a\nhttps://example.org/a'), /duplicate/)
  assert.throws(() => parseSourceLines(Array.from({ length: 21 }, (_, i) => 'https://example.org/' + i).join('\n')), /no more than 20/)
})

test('contact validation rejects incomplete or oversized messages', () => {
  assert.match(validateContactPayload({ name: '', email: 'bad', subject: '', message: '' }), /Name/)
  assert.match(validateContactPayload({ name: 'A', email: 'person@example.org', subject: 'Hi', message: 'short' }), /Subject/)
  assert.equal(validateContactPayload({ name: 'A', email: 'person@example.org', subject: 'Question', message: 'A sufficiently long message.' }), null)
})
