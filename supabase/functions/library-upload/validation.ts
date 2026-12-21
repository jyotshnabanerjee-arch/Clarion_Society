function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((value, index) => bytes[index] === value)
}

function validateDocx(bytes: Uint8Array) {
  try {
    if (!startsWith(bytes, [0x50, 0x4b, 0x03, 0x04])) return false
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    const lowerBound = Math.max(0, bytes.length - 65_557)
    let endRecord = -1
    for (let offset = bytes.length - 22; offset >= lowerBound; offset -= 1) {
      if (view.getUint32(offset, true) !== 0x06054b50) continue
      const commentLength = view.getUint16(offset + 20, true)
      if (offset + 22 + commentLength === bytes.length) {
        endRecord = offset
        break
      }
    }
    if (endRecord < 0) return false

    const diskNumber = view.getUint16(endRecord + 4, true)
    const directoryDisk = view.getUint16(endRecord + 6, true)
    const entriesOnDisk = view.getUint16(endRecord + 8, true)
    const totalEntries = view.getUint16(endRecord + 10, true)
    const directorySize = view.getUint32(endRecord + 12, true)
    const directoryOffset = view.getUint32(endRecord + 16, true)
    if (diskNumber !== 0 || directoryDisk !== 0 || entriesOnDisk !== totalEntries ||
        totalEntries < 2 || totalEntries > 4096 || totalEntries === 0xffff ||
        directorySize === 0xffffffff || directoryOffset === 0xffffffff ||
        directoryOffset + directorySize > endRecord) return false

    const directoryEnd = directoryOffset + directorySize
    let cursor = directoryOffset
    let totalUncompressed = 0
    let hasContentTypes = false
    let hasDocument = false
    const decoder = new TextDecoder('utf-8', { fatal: true })

    while (cursor < directoryEnd) {
      if (cursor + 46 > directoryEnd || view.getUint32(cursor, true) !== 0x02014b50) return false
      const flags = view.getUint16(cursor + 8, true)
      const method = view.getUint16(cursor + 10, true)
      const compressedSize = view.getUint32(cursor + 20, true)
      const uncompressedSize = view.getUint32(cursor + 24, true)
      const nameLength = view.getUint16(cursor + 28, true)
      const extraLength = view.getUint16(cursor + 30, true)
      const commentLength = view.getUint16(cursor + 32, true)
      const diskStart = view.getUint16(cursor + 34, true)
      const localOffset = view.getUint32(cursor + 42, true)
      const next = cursor + 46 + nameLength + extraLength + commentLength
      if (next > directoryEnd || nameLength === 0 || diskStart !== 0 ||
          (flags & 1) !== 0 || (method !== 0 && method !== 8) ||
          compressedSize === 0xffffffff || uncompressedSize === 0xffffffff ||
          localOffset === 0xffffffff) return false

      const nameBytes = bytes.subarray(cursor + 46, cursor + 46 + nameLength)
      const name = decoder.decode(nameBytes)
      if (name.startsWith('/') || name.includes('..') || name.includes('\\')) return false
      totalUncompressed += uncompressedSize
      if (totalUncompressed > 100 * 1024 * 1024) return false

      if (localOffset + 30 > directoryOffset || view.getUint32(localOffset, true) !== 0x04034b50) return false
      const localFlags = view.getUint16(localOffset + 6, true)
      const localMethod = view.getUint16(localOffset + 8, true)
      const localNameLength = view.getUint16(localOffset + 26, true)
      const localExtraLength = view.getUint16(localOffset + 28, true)
      const localNameStart = localOffset + 30
      const dataStart = localNameStart + localNameLength + localExtraLength
      if (localFlags !== flags || localMethod !== method ||
          localNameLength !== nameLength || dataStart + compressedSize > directoryOffset) return false
      const localName = decoder.decode(bytes.subarray(localNameStart, localNameStart + localNameLength))
      if (localName !== name) return false

      if (name === '[Content_Types].xml') {
        if (uncompressedSize < 1 || uncompressedSize > 1024 * 1024) return false
        hasContentTypes = true
      }
      if (name === 'word/document.xml') {
        if (uncompressedSize < 1 || uncompressedSize > 10 * 1024 * 1024) return false
        hasDocument = true
      }
      cursor = next
    }
    return cursor === directoryEnd && hasContentTypes && hasDocument
  } catch {
    return false
  }
}

export function validateBytes(bytes: Uint8Array, extension: string) {
  if (extension === 'pdf') return new TextDecoder().decode(bytes.slice(0, 5)) === '%PDF-'
  if (extension === 'doc') return startsWith(bytes, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
  if (extension === 'docx') return validateDocx(bytes)
  if (extension === 'txt') {
    try {
      const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
      return !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(decoded)
    } catch {
      return false
    }
  }
  return false
}
