import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

async function walk(directory, base = directory) {
  const result = {};
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) Object.assign(result, await walk(file, base));
    else result[path.relative(base, file).split(path.sep).join('/')] = (await readFile(file)).toString('base64');
  }
  return result;
}

await mkdir('windows', { recursive: true });
const assets = await walk('dist');
await writeFile('windows/assets.json', JSON.stringify(assets));
console.log(`Embedded ${Object.keys(assets).length} offline assets.`);
