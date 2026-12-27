const magic = 0x0143da20;
const headerSize = 9;

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function header(blob) {
  assert(Buffer.isBuffer(blob) && blob.length >= headerSize, 'Invalid Node SEA blob: truncated header');
  assert(blob.readUInt32LE(0) === magic, 'Invalid Node SEA blob: magic does not match Node 22');
  const flags = blob.readUInt32LE(4);
  assert((flags & ~1) === 0, 'Unsupported Node SEA flags: this Windows build requires useSnapshot=false and useCodeCache=false, without assets or execArgv');
  assert(blob[8] <= 2, 'Invalid Node SEA execArgvExtension');
  return blob.subarray(0, headerSize);
}

function size(blob, offset, width) {
  assert(offset + width <= blob.length, 'Invalid Node SEA blob: truncated size_t');
  if (width === 4) return blob.readUInt32LE(offset);
  const value = blob.readBigUInt64LE(offset);
  assert(value <= 0xffffffffn, 'Node SEA value exceeds the Windows 32-bit size_t range');
  return Number(value);
}

function string(blob, offset, width) {
  const length = size(blob, offset, width);
  const start = offset + width;
  assert(start + length <= blob.length, 'Invalid Node SEA blob: string exceeds the blob size');
  return { data: blob.subarray(start, start + length), next: start + length };
}

export function decodeSeaBlob(blob, width) {
  assert(width === 4 || width === 8, 'Node SEA size_t width must be 4 (i386) or 8 (x64)');
  const prefix = header(blob);
  const path = string(blob, headerSize, width);
  assert(path.data.length > 0 && !path.data.includes(0), 'Invalid Node SEA blob: code path is empty or contains NUL bytes');
  const main = string(blob, path.next, width);
  assert(main.data.length > 0, 'Invalid Node SEA blob: main script is empty');
  assert(main.next === blob.length, 'Invalid Node SEA blob: trailing data or incorrect size_t width');
  return { header: prefix, codePath: path.data, main: main.data };
}

function encodedSize(value, width) {
  const bytes = Buffer.alloc(width);
  if (width === 4) {
    assert(value <= 0xffffffff, 'Node SEA value exceeds the Windows 32-bit size_t range');
    bytes.writeUInt32LE(value);
  } else bytes.writeBigUInt64LE(BigInt(value));
  return bytes;
}

export function encodeSeaBlob(blob, width) {
  assert(width === 4 || width === 8, 'Node SEA size_t width must be 4 (i386) or 8 (x64)');
  const prefix = header(blob.header || blob);
  const path = blob.codePath;
  const main = blob.main;
  assert(Buffer.isBuffer(path) && path.length && !path.includes(0), 'Invalid Node SEA code path');
  assert(Buffer.isBuffer(main) && main.length, 'Invalid Node SEA main script');
  return Buffer.concat([prefix, encodedSize(path.length, width), path, encodedSize(main.length, width), main]);
}

export function convertSeaBlobToI386(blob, hostWidth = process.arch === 'ia32' ? 4 : 8) {
  // Node 22 serializes std::string_view lengths as native size_t. A 64-bit
  // builder therefore emits 8-byte lengths; Windows i386 reads 4-byte lengths.
  const decoded = decodeSeaBlob(blob, hostWidth);
  const converted = encodeSeaBlob(decoded, 4);
  const verified = decodeSeaBlob(converted, 4);
  assert(verified.codePath.equals(decoded.codePath) && verified.main.equals(decoded.main), 'Node SEA 32-bit conversion changed the application');
  return converted;
}

export function verifyI386SeaBlob(blob, expectedMain) {
  const decoded = decodeSeaBlob(blob, 4);
  if (expectedMain) assert(decoded.main.equals(expectedMain), 'The Windows i386 SEA main script differs from the bundled application');
  return decoded;
}
