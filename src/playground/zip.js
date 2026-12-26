// Packs text files into a zip without compressing them, which is all a small project needs.
// zip({ 'folder/file.txt': 'text' }) → Uint8Array
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1
  return n >>> 0
})
const checksum = (bytes) => ~bytes.reduce((c, b) => TABLE[(c ^ b) & 255] ^ (c >>> 8), -1) >>> 0

// a list of [size in bytes, value] as little-endian numbers
function numbers(...fields) {
  const view = new DataView(new ArrayBuffer(fields.reduce((sum, [size]) => sum + size, 0)))
  let at = 0
  for (const [size, value] of fields) {
    if (size === 2) view.setUint16(at, value, true)
    else view.setUint32(at, value, true)
    at += size
  }
  return new Uint8Array(view.buffer)
}

export function zip(files, now = new Date()) {
  const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)
  const date = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()
  const encoder = new TextEncoder()
  const parts = [], directory = []
  let offset = 0

  for (const [path, text] of Object.entries(files)) {
    const name = encoder.encode(path), data = encoder.encode(text)
    // version 2.0, names in UTF-8, stored, time, date, checksum, both sizes, name length, no extra field
    const about = [[2, 20], [2, 0x0800], [2, 0], [2, time], [2, date], [4, checksum(data)], [4, data.length], [4, data.length], [2, name.length], [2, 0]]
    const header = numbers([4, 0x04034b50], ...about)
    parts.push(header, name, data)
    directory.push(numbers([4, 0x02014b50], [2, 20], ...about, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]), name)
    offset += header.length + name.length + data.length
  }

  const size = directory.reduce((sum, part) => sum + part.length, 0), count = Object.keys(files).length
  const all = [...parts, ...directory, numbers([4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, size], [4, offset], [2, 0])]
  const result = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0))
  let at = 0
  for (const part of all) { result.set(part, at); at += part.length }
  return result
}
