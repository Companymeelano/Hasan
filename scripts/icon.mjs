import sharp from 'sharp';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('build', { recursive: true });
const sizes = [16, 32, 48, 64, 128, 256];
const images = await Promise.all(sizes.map(async (size) => ({ size, data: await sharp('public/logo.svg').resize(size, size).png({ compressionLevel: 9 }).toBuffer() })));
await writeFile('build/icon.png', images.at(-1).data);
const header = Buffer.alloc(6 + images.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(images.length, 4);
let offset = header.length;
for (const [index, image] of images.entries()) {
  const entry = 6 + index * 16;
  header[entry] = image.size === 256 ? 0 : image.size;
  header[entry + 1] = image.size === 256 ? 0 : image.size;
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(image.data.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += image.data.length;
}
await writeFile('build/icon.ico', Buffer.concat([header, ...images.map((image) => image.data)]));
console.log('Created build/icon.png and compressed build/icon.ico');
