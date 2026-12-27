import { copyFile, mkdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { generateInstallerArt } from './installer-art.mjs';
import { verifyInstaller } from './verify-installer.mjs';

const bundleHash = 'c18e9ad9684cf4c5bbd7b768cbf1b056d40771d7bd9ae1b513346452decf89d2';
const bundleBlob = 'd82dcd588b7665700d0640bac5b12c1b3bc7ae4a';
const bundleApi = `https://api.github.com/repos/electron-userland/electron-builder-binaries/git/blobs/${bundleBlob}`;
const bundleArchive = 'release/nsis-bundle-3.13.tar.gz';
const bundleDirectory = 'release/nsis';
const stage = 'build/installer';
const hash = (data) => createHash('sha256').update(data).digest('hex');
const exists = async (file) => { try { await stat(file); return true; } catch { return false; } };
const absolute = (file) => path.resolve(file).replaceAll('\\', '/');
const run = (command, args, options = {}) => {
  const result = spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status}`);
  return result;
};
const compilerWorks = (command, env = process.env) => {
  const result = spawnSync(command, ['-VERSION'], { stdio: 'pipe', env });
  return !result.error && result.status === 0;
};

async function downloadBundle() {
  if (await exists(bundleArchive) && hash(await readFile(bundleArchive)) === bundleHash) return;
  await mkdir('release', { recursive: true });
  let data;
  try {
    const response = await fetch(bundleApi, { headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'AlNaser-Installer' } });
    if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);
    const blob = await response.json();
    if (blob.encoding !== 'base64' || typeof blob.content !== 'string') throw new Error('GitHub did not return a base64 blob');
    data = Buffer.from(blob.content, 'base64');
  } catch (error) {
    const gh = spawnSync('gh', ['api', `repos/electron-userland/electron-builder-binaries/git/blobs/${bundleBlob}`, '--jq', '.content'], { encoding: 'utf8' });
    if (gh.error || gh.status !== 0 || !gh.stdout?.trim()) throw new Error(`Could not download NSIS 3.13 (${error.message}). Install makensis or set MAKENSIS to its executable.`);
    data = Buffer.from(gh.stdout.trim(), 'base64');
  }
  if (hash(data) !== bundleHash) throw new Error('NSIS bundle checksum mismatch');
  await writeFile(`${bundleArchive}.tmp`, data);
  await rename(`${bundleArchive}.tmp`, bundleArchive);
}

async function findCompiler() {
  if (process.env.MAKENSIS) {
    if (!compilerWorks(process.env.MAKENSIS)) throw new Error(`MAKENSIS is not executable: ${process.env.MAKENSIS}`);
    return { command: process.env.MAKENSIS, env: process.env };
  }
  if (compilerWorks('makensis')) return { command: 'makensis', env: process.env };
  if (process.platform === 'win32' && compilerWorks('makensis.exe')) return { command: 'makensis.exe', env: process.env };
  await downloadBundle();
  const dataDirectory = absolute(`${bundleDirectory}/windows`);
  const binary = process.platform === 'win32' ? `${bundleDirectory}/windows/makensis.exe` : process.platform === 'darwin' && (process.arch === 'x64' || process.arch === 'arm64') ? `${bundleDirectory}/mac/${process.arch}/makensis` : process.platform === 'linux' && (process.arch === 'x64' || process.arch === 'arm64') ? `${bundleDirectory}/linux/${process.arch}/makensis` : '';
  if (!binary) throw new Error('This platform needs a system NSIS compiler; set MAKENSIS to its executable.');
  if (!await exists(`${bundleDirectory}/windows/Include/MUI2.nsh`) || !await exists(binary)) {
    await rm(bundleDirectory, { recursive: true, force: true });
    await mkdir(bundleDirectory, { recursive: true });
    run(process.platform === 'win32' ? 'tar.exe' : 'tar', ['-xzf', absolute(bundleArchive), '-C', absolute(bundleDirectory), '--strip-components=1']);
  }
  const command = absolute(binary);
  const env = { ...process.env, NSISDIR: dataDirectory };
  if (!compilerWorks(command, env)) throw new Error(`NSIS compiler is not executable: ${command}`);
  return { command, env };
}

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const version = pkg.version;
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`NSIS needs a numeric three-part version: ${version}`);
const versionDotted = `${version}.0`;
const app = 'release/AlNaser-Windows.exe';
if (!await exists(app)) throw new Error('Build the full x86 application first with npm run package:portable.');
if (!await exists('build/icon.ico')) run(process.execPath, ['scripts/icon.mjs']);
await mkdir(`${stage}/licenses`, { recursive: true });
await mkdir('artifacts', { recursive: true });
await generateInstallerArt(stage);
const fa = (text) => text.replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
const guide = (await readFile('artifacts/START-HERE-SETUP.txt', 'utf8')).replace(/\b\d+\.\d+\.\d+\b/g, version).replace(/[۰-۹]+[.٫][۰-۹]+[.٫][۰-۹]+/g, fa(version));
await writeFile(`${stage}/START-HERE.txt`, `\ufeff${guide.replace(/\r?\n/g, '\r\n')}`);
await copyFile('artifacts/THIRD-PARTY-NOTICES.txt', `${stage}/THIRD-PARTY-NOTICES.txt`);
await copyFile('artifacts/Node-LICENSE.txt', `${stage}/licenses/Node.txt`);
await copyFile('installer/nsis-license.txt', `${stage}/licenses/NSIS.txt`);
for (const [name, source] of Object.entries({ ExcelJS: 'exceljs', 'Jalaali-JS': 'jalaali-js', Lucide: 'lucide-react', React: 'react', ReactDOM: 'react-dom', Vazirmatn: '@fontsource/vazirmatn' })) await copyFile(`node_modules/${source}/LICENSE`, `${stage}/licenses/${name}.txt`);
const appHash = hash(await readFile(app));
await writeFile(`${stage}/SHA256SUMS.txt`, `${appHash}  AlNaser-Windows.exe\n`);
const output = `artifacts/AlNaser-Setup-${version}.exe`;
const compiler = await findCompiler();
const compilerEnv = process.platform === 'win32' ? compiler.env : { ...compiler.env, LANG: process.platform === 'darwin' ? 'en_US.UTF-8' : 'C.UTF-8', LC_ALL: process.platform === 'darwin' ? 'en_US.UTF-8' : 'C.UTF-8' };
const options = [`-DVERSION=${version}`, `-DVERSION_DOTTED=${versionDotted}`, `-DROOT=${absolute('.')}`, `-DSTAGE=${absolute(stage)}`, `-DAPP_EXE=${absolute(app)}`, `-DOUTFILE=${absolute(output)}`, `-DESTIMATED_SIZE=${Math.ceil((await stat(app)).size / 1024) + 1024}`];
run(compiler.command, [...options, '-V4', absolute('installer/setup.nsi')], { env: compilerEnv });
const setupHash = hash(await readFile(output));
const sums = `${setupHash}  AlNaser-Setup-${version}.exe\n${appHash}  AlNaser-Windows.exe\n`;
await writeFile(`artifacts/SHA256SUMS-SETUP-${version}.txt`, sums);
await verifyInstaller(output, app, version);
console.log(`Created ${absolute(output)}\nSETUP SHA256 ${setupHash}\nAPP SHA256 ${appHash}`);
