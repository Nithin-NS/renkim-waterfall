import { readFile, readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { crc32, deflateRawSync } from 'node:zlib'

// Small non-ZIP64 archive writer with deterministic entry order and timestamps.
export async function writeZip(file, entries) {
  const locals = []
  const central = []
  let offset = 0
  for (const [name, content] of entries.sort(([a], [b]) => a.localeCompare(b, 'en'))) {
    const key = Buffer.from(name)
    const bytes = Buffer.from(content)
    const compressed = deflateRawSync(bytes, { level: 9 })
    const checksum = crc32(bytes)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x800, 6)
    local.writeUInt16LE(8, 8)
    local.writeUInt16LE(33, 12)
    local.writeUInt32LE(checksum, 14)
    local.writeUInt32LE(compressed.length, 18)
    local.writeUInt32LE(bytes.length, 22)
    local.writeUInt16LE(key.length, 26)
    const directory = Buffer.alloc(46)
    directory.writeUInt32LE(0x02014b50)
    directory.writeUInt16LE(20, 4)
    local.copy(directory, 6, 4, 28)
    directory.writeUInt32LE(offset, 42)
    locals.push(local, key, compressed)
    central.push(directory, key)
    offset += local.length + key.length + compressed.length
  }
  const listing = Buffer.concat(central)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50)
  end.writeUInt16LE(entries.length, 8)
  end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(listing.length, 12)
  end.writeUInt32LE(offset, 16)
  await writeFile(file, Buffer.concat([...locals, listing, end]))
}

export async function zipTree(file, directory, prefix) {
  const entries = []
  async function visit(folder, path) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const local = join(folder, entry.name)
      const name = `${path}/${entry.name}`
      if (entry.isDirectory()) await visit(local, name)
      else if (entry.isFile()) entries.push([name, await readFile(local)])
      else throw new Error(`Unsupported archive entry: ${local}`)
    }
  }
  await visit(directory, prefix)
  await writeZip(file, entries)
  return entries.length
}
