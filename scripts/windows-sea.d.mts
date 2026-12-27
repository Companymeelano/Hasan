export interface SeaBlob {
  header: Buffer;
  codePath: Buffer;
  main: Buffer;
}

export function decodeSeaBlob(blob: Buffer, width: number): SeaBlob;
export function encodeSeaBlob(blob: SeaBlob, width: number): Buffer;
export function convertSeaBlobToI386(blob: Buffer, hostWidth?: number): Buffer;
export function verifyI386SeaBlob(blob: Buffer, expectedMain?: Buffer): SeaBlob;
