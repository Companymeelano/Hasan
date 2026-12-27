import { describe, expect, it } from 'vitest';
import { convertSeaBlobToI386, decodeSeaBlob, encodeSeaBlob, verifyI386SeaBlob } from '../scripts/windows-sea.mjs';

const header = Buffer.from([0x20, 0xda, 0x43, 0x01, 1, 0, 0, 0, 1]);
const codePath = Buffer.from('release/AlNaser-server.cjs');
const main = Buffer.from('console.log("Al Naser — آل ناصر");\n');
const make = (width: number) => encodeSeaBlob({ header, codePath, main }, width);

describe('Windows i386 Node SEA serialization', () => {
  it('reproduces the 64-bit host blob misread that caused exit 134', () => {
    const host = make(8);
    expect(host.readUInt32LE(9)).toBe(codePath.length);
    expect(host.subarray(13, 17).equals(Buffer.alloc(4))).toBe(true);
    expect(host.readUInt32LE(13 + codePath.length)).toBe(0x736a632e);
    expect(() => decodeSeaBlob(host, 4)).toThrow(/NUL/);
    expect(decodeSeaBlob(host, 8).main).toEqual(main);
  });

  it('converts host 64-bit size_t fields to real 32-bit fields without changing the code', () => {
    const host = make(8);
    const converted = convertSeaBlobToI386(host, 8);
    expect(converted.length).toBe(host.length - 8);
    expect(converted.readUInt32LE(9)).toBe(codePath.length);
    expect(converted.readUInt32LE(13 + codePath.length)).toBe(main.length);
    expect(verifyI386SeaBlob(converted, main).codePath).toEqual(codePath);
    expect(converted).toEqual(make(4));
  });

  it('accepts a native 32-bit host blob without changing it', () => {
    const native = make(4);
    expect(convertSeaBlobToI386(native, 4)).toEqual(native);
  });

  it('preserves Node header flags and execArgvExtension', () => {
    const other = Buffer.from(header); other[4] = 0; other[8] = 2;
    const encoded = encodeSeaBlob({ header: other, codePath, main }, 8);
    expect(convertSeaBlobToI386(encoded, 8).subarray(0, 9)).toEqual(other);
  });

  it('rejects corrupt, unsupported and mismatched blobs instead of packaging them', () => {
    const invalid = Buffer.from(make(4)); invalid[0] ^= 1;
    const snapshot = Buffer.from(make(4)); snapshot[4] = 3;
    expect(() => decodeSeaBlob(invalid, 4)).toThrow(/magic/);
    expect(() => decodeSeaBlob(snapshot, 4)).toThrow(/flags/);
    expect(() => decodeSeaBlob(make(4).subarray(0, -1), 4)).toThrow(/exceeds/);
    expect(() => verifyI386SeaBlob(make(4), Buffer.from('different'))).toThrow(/differs/);
  });
});
