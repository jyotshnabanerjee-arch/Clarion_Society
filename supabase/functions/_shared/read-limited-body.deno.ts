import { readLimitedBody, RequestBodyTooLargeError } from './read-limited-body.ts'

function streamOf(chunks: Uint8Array[]) {
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(chunk)
      controller.close()
    },
  })
}

Deno.test('reads a body within the limit, including chunked streams', async () => {
  const request = new Request('https://example.test', {
    method: 'POST',
    headers: { 'content-type': 'text/plain' },
    body: streamOf([new Uint8Array([1, 2]), new Uint8Array([3, 4])]),
  })
  const body = await readLimitedBody(request, 4)
  if (body.join(',') !== '1,2,3,4') throw new Error('Body bytes were not preserved')
})

Deno.test('rejects oversized bodies even without a Content-Length header', async () => {
  const request = new Request('https://example.test', {
    method: 'POST',
    body: streamOf([new Uint8Array(5), new Uint8Array(5)]),
  })
  try {
    await readLimitedBody(request, 8)
    throw new Error('Oversized body was accepted')
  } catch (error) {
    if (!(error instanceof RequestBodyTooLargeError)) throw error
  }
})

Deno.test('rejects a declared oversized body before reading it', async () => {
  const request = new Request('https://example.test', {
    method: 'POST',
    headers: { 'content-length': '9' },
    body: new Uint8Array([1]),
  })
  try {
    await readLimitedBody(request, 8)
    throw new Error('Declared oversized body was accepted')
  } catch (error) {
    if (!(error instanceof RequestBodyTooLargeError)) throw error
  }
})

Deno.test('accepts an empty body and rejects invalid limits', async () => {
  const request = new Request('https://example.test', { method: 'POST' })
  const body = await readLimitedBody(request, 0)
  if (body.byteLength !== 0) throw new Error('Expected an empty body')
  let rejected = false
  try {
    await readLimitedBody(request, -1)
  } catch {
    rejected = true
  }
  if (!rejected) throw new Error('Negative body limit was accepted')
})
