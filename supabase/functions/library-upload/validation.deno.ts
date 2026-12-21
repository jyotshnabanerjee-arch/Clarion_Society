import { validateBytes } from './validation.ts'

function assert(condition: boolean, message: string) {
  if (!condition) throw new Error(message)
}

function makeStoredZip(entries: Array<{ name: string; data: string }>) {
  const encoder = new TextEncoder()
  const localParts: Uint8Array[] = []
  const centralParts: Uint8Array[] = []
  let localOffset = 0
  let centralSize = 0

  for (const entry of entries) {
    const name = encoder.encode(entry.name)
    const data = encoder.encode(entry.data)
    const local = new Uint8Array(30 + name.length + data.length)
    const localView = new DataView(local.buffer)
    localView.setUint32(0, 0x04034b50, true)
    localView.setUint16(4, 20, true)
    localView.setUint16(8, 0, true)
    localView.setUint32(18, data.length, true)
    localView.setUint32(22, data.length, true)
    localView.setUint16(26, name.length, true)
    local.set(name, 30)
    local.set(data, 30 + name.length)
    localParts.push(local)

    const central = new Uint8Array(46 + name.length)
    const centralView = new DataView(central.buffer)
    centralView.setUint32(0, 0x02014b50, true)
    centralView.setUint16(4, 20, true)
    centralView.setUint16(6, 20, true)
    centralView.setUint16(10, 0, true)
    centralView.setUint32(20, data.length, true)
    centralView.setUint32(24, data.length, true)
    centralView.setUint16(28, name.length, true)
    centralView.setUint32(42, localOffset, true)
    central.set(name, 46)
    centralParts.push(central)
    localOffset += local.length
    centralSize += central.length
  }

  const end = new Uint8Array(22)
  const endView = new DataView(end.buffer)
  endView.setUint32(0, 0x06054b50, true)
  endView.setUint16(8, entries.length, true)
  endView.setUint16(10, entries.length, true)
  endView.setUint32(12, centralSize, true)
  endView.setUint32(16, localOffset, true)

  const result = new Uint8Array(localOffset + centralSize + end.length)
  let offset = 0
  for (const part of localParts) { result.set(part, offset); offset += part.length }
  for (const part of centralParts) { result.set(part, offset); offset += part.length }
  result.set(end, offset)
  return result
}

Deno.test('valid PDF signature is accepted', () => {
  assert(validateBytes(new TextEncoder().encode('%PDF-1.7 sample'), 'pdf'), 'Expected PDF signature to pass')
})

Deno.test('invalid PDF and DOC signatures are rejected', () => {
  assert(!validateBytes(new TextEncoder().encode('not a PDF'), 'pdf'), 'Invalid PDF passed')
  assert(!validateBytes(new Uint8Array([1, 2, 3, 4]), 'doc'), 'Invalid DOC passed')
})

Deno.test('valid legacy DOC signature is accepted', () => {
  assert(validateBytes(new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]), 'doc'), 'Expected DOC signature to pass')
})

Deno.test('DOCX requires a valid ZIP directory and both required Office entries', () => {
  const valid = makeStoredZip([
    { name: '[Content_Types].xml', data: '<Types/>' },
    { name: 'word/document.xml', data: '<document/>' },
  ])
  const incomplete = makeStoredZip([{ name: '[Content_Types].xml', data: '<Types/>' }])
  assert(validateBytes(valid, 'docx'), 'Valid minimal DOCX container was rejected')
  assert(!validateBytes(incomplete, 'docx'), 'DOCX without document.xml was accepted')
})

Deno.test('DOCX rejects damaged ZIP structures and unsafe entry paths', () => {
  const valid = makeStoredZip([
    { name: '[Content_Types].xml', data: '<Types/>' },
    { name: 'word/document.xml', data: '<document/>' },
  ])
  const damaged = valid.slice()
  damaged[0] = 0
  assert(!validateBytes(damaged, 'docx'), 'Damaged ZIP local header was accepted')
  const unsafe = makeStoredZip([
    { name: '[Content_Types].xml', data: '<Types/>' },
    { name: '../word/document.xml', data: '<document/>' },
  ])
  assert(!validateBytes(unsafe, 'docx'), 'Unsafe ZIP entry path was accepted')
})

Deno.test('TXT requires valid UTF-8 without binary control bytes', () => {
  assert(validateBytes(new TextEncoder().encode('Plain text document\n'), 'txt'), 'Valid text was rejected')
  assert(!validateBytes(new Uint8Array([0xff, 0xfe, 0x00]), 'txt'), 'Binary data was accepted as text')
  assert(!validateBytes(new TextEncoder().encode('bad\u0000text'), 'txt'), 'Control characters were accepted')
})
