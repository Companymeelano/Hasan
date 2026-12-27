import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

export async function bitmap(source, target) {
  const { data, info } = await sharp(source).flatten({ background: '#101827' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  if (info.channels !== 3) throw new Error(`Expected RGB artwork: ${source}`);
  const stride = Math.ceil(info.width * 3 / 4) * 4;
  const pixels = stride * info.height;
  const header = Buffer.alloc(54);
  header.write('BM', 0, 'ascii');
  header.writeUInt32LE(54 + pixels, 2);
  header.writeUInt32LE(54, 10);
  header.writeUInt32LE(40, 14);
  header.writeInt32LE(info.width, 18);
  header.writeInt32LE(info.height, 22);
  header.writeUInt16LE(1, 26);
  header.writeUInt16LE(24, 28);
  header.writeUInt32LE(pixels, 34);
  header.writeInt32LE(3780, 38);
  header.writeInt32LE(3780, 42);
  const output = Buffer.alloc(54 + pixels);
  header.copy(output);
  for (let y = 0; y < info.height; y++) {
    for (let x = 0; x < info.width; x++) {
      const source = (y * info.width + x) * 3;
      const destination = 54 + (info.height - y - 1) * stride + x * 3;
      output[destination] = data[source + 2];
      output[destination + 1] = data[source + 1];
      output[destination + 2] = data[source];
    }
  }
  await writeFile(target, output);
}

export async function generateInstallerArt(directory) {
  await mkdir(directory, { recursive: true });
  for (const name of ['wizard', 'header']) await bitmap(`installer/${name}.svg`, `${directory}/${name}.bmp`);
}
