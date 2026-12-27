import { chmod, mkdir, readFile, readdir, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as PE from 'pe-library';
import * as ResEdit from 'resedit';
import { verifyI386SeaBlob } from './windows-sea.mjs';

const require = createRequire(import.meta.url);
const hash = (data) => createHash('sha256').update(data).digest('hex');
const assert = (condition, message) => { if (!condition) throw new Error(message); };

async function sevenZip() {
  if (process.env.SEVEN_ZIP) {
    const explicit = spawnSync(process.env.SEVEN_ZIP, ['i'], { stdio: 'pipe' });
    if (explicit.error || explicit.status !== 0) throw new Error(`SEVEN_ZIP is not executable: ${process.env.SEVEN_ZIP}`);
    return process.env.SEVEN_ZIP;
  }
  const bundledPath = require('7z-bin').path7z;
  if (process.platform !== 'win32') await chmod(bundledPath, 0o755);
  const bundled = spawnSync(bundledPath, ['i'], { stdio: 'pipe' });
  if (!bundled.error && bundled.status === 0) return bundledPath;
  const system = process.platform === 'win32' ? '7z.exe' : '7z';
  const found = spawnSync(system, ['i'], { stdio: 'pipe' });
  if (!found.error && found.status === 0) return system;
  throw new Error('7-Zip 26 or newer is required to verify the NSIS archive.');
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`7-Zip exited with ${result.status}: ${result.stdout}\n${result.stderr}`);
  return result.stdout;
}

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

function checkPe(data, label, version) {
  assert(data.subarray(0, 2).toString() === 'MZ', `${label}: not a Windows executable`);
  const pe = data.readUInt32LE(0x3c);
  assert(data.toString('ascii', pe, pe + 4) === 'PE\0\0', `${label}: invalid PE header`);
  assert(data.readUInt16LE(pe + 4) === 0x014c, `${label}: must be Windows i386`);
  assert(data.readUInt16LE(pe + 24) === 0x010b, `${label}: must be PE32`);
  assert(data.readUInt16LE(pe + 24 + 68) === 2, `${label}: must be a GUI executable`);
  const checksum = data.readUInt32LE(pe + 24 + 64);
  if (checksum) assert(checksum === PE.calculateCheckSumForPE(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)), `${label}: invalid PE checksum`);
  const executable = PE.NtExecutable.from(data, { ignoreCert: true });
  const resource = PE.NtExecutableResource.from(executable);
  const manifest = resource.getResourceEntriesAsString(24, 1).map(([, value]) => value).join('\n');
  assert(manifest.includes('asInvoker'), `${label}: user-level execution manifest is missing`);
  assert(manifest.includes('{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}'), `${label}: Windows 10 compatibility manifest is missing`);
  assert(/dpiAware/i.test(manifest), `${label}: DPI-aware manifest is missing`);
  const groups = ResEdit.Resource.IconGroupEntry.fromEntries(resource.entries);
  assert(groups.some((group) => group.icons.length === 6), `${label}: six-size application icon is missing`);
  const versions = ResEdit.Resource.VersionInfo.fromEntries(resource.entries);
  const [major, minor, patch] = version.split('.').map(Number);
  assert(versions.some((entry) => entry.fixedInfo.fileVersionMS === major * 65536 + minor && entry.fixedInfo.fileVersionLS === patch * 65536), `${label}: incorrect fixed file version`);
  const strings = versions.flatMap((entry) => entry.getAllLanguagesForStringValues().map((language) => entry.getStringValues(language)));
  assert(strings.some((entry) => entry.ProductVersion === version), `${label}: incorrect product version`);
  assert(strings.some((entry) => entry.ProductName === 'آل ناصر | مدیریت فروش'), `${label}: Persian product name is missing`);
  return { manifest, icons: groups.map((group) => group.icons.length), versions: strings.length };
}

function checkApplication(data) {
  assert(data.subarray(0, 2).toString() === 'MZ', 'Application: not a Windows executable');
  const pe = data.readUInt32LE(0x3c);
  assert(data.toString('ascii', pe, pe + 4) === 'PE\0\0' && data.readUInt16LE(pe + 4) === 0x014c && data.readUInt16LE(pe + 24) === 0x010b, 'Application: must be Windows PE32/i386');
  assert(data.readUInt16LE(pe + 24 + 68) === 2, 'Application: must be a GUI executable');
  const checksum = data.readUInt32LE(pe + 24 + 64);
  assert(checksum === PE.calculateCheckSumForPE(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength)), 'Application: invalid Windows PE checksum');
  const executable = PE.NtExecutable.from(data, { ignoreCert: true });
  const resource = PE.NtExecutableResource.from(executable);
  const sea = resource.entries.find((entry) => entry.type === 10 && entry.id === 'NODE_SEA_BLOB');
  assert(sea, 'Application: Node SEA resource is missing');
  const decoded = verifyI386SeaBlob(Buffer.from(sea.bin));
  assert(decoded.main.includes(Buffer.from('Starting Al Naser')) && decoded.main.includes(Buffer.from('/api/health')) && decoded.main.includes(Buffer.from('/api/data')), 'Application: full standalone server is missing from the 32-bit SEA blob');
  return decoded;
}

export async function verifyInstaller(setup, app, version) {
  const setupData = await readFile(setup);
  const appData = await readFile(app);
  const application = checkApplication(appData);
  const details = checkPe(setupData, 'Installer', version);
  const binary = await sevenZip();
  const listing = run(binary, ['l', '-slt', '-sccUTF-8', path.resolve(setup)]);
  assert(/Type = Nsis/i.test(listing), '7-Zip did not recognize the NSIS archive');
  const extraction = 'release/installer-verify';
  await rm(extraction, { recursive: true, force: true });
  await mkdir(extraction, { recursive: true });
  run(binary, ['x', '-y', '-sccUTF-8', `-o${path.resolve(extraction)}`, path.resolve(setup)]);
  const files = await walk(extraction);
  const find = (name) => files.find((file) => path.basename(file).toLowerCase() === name.toLowerCase());
  for (const name of ['AlNaser-Windows.exe', 'START-HERE.txt', 'THIRD-PARTY-NOTICES.txt', 'SHA256SUMS.txt', 'logo.svg', 'AlNaser-Diagnostic.cmd', 'Node.txt', 'NSIS.txt', 'ExcelJS.txt', 'Jalaali-JS.txt', 'Lucide.txt', 'React.txt', 'ReactDOM.txt', 'Vazirmatn.txt']) assert(find(name), `Installer payload is missing ${name}`);
  const embedded = await readFile(find('AlNaser-Windows.exe'));
  assert(hash(embedded) === hash(appData), 'Embedded application differs from the full x86 application');
  assert(checkApplication(embedded).main.equals(application.main), 'Embedded application has a different 32-bit SEA payload');
  const guide = await readFile(find('START-HERE.txt'));
  assert(guide.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), 'Installed Persian guide is missing its UTF-8 BOM');
  assert(guide.toString('utf8').includes('آل ناصر'), 'Installed Persian guide is empty or corrupt');
  assert((await readFile(find('NSIS.txt'), 'utf8')).includes('SPECIAL EXCEPTION FOR LZMA'), 'NSIS license is incomplete');
  assert(!find('al-naser-data.json') && !find('running.json'), 'Installer unexpectedly includes user data');
  const uninstaller = find('Uninstall.exe');
  assert(uninstaller, 'Installer payload is missing the generated Uninstall.exe');
  checkPe(await readFile(uninstaller), 'Uninstaller', version);
  console.log(`Verified NSIS PE32/i386 GUI, Windows 10 manifest, DPI awareness, ${details.icons.join('/')} icon sizes, Persian version strings and ${files.length} extracted entries.`);
  console.log(`Verified embedded uninstaller PE32/i386 GUI and manifest, and the full application 32-bit Node SEA payload (${application.main.length} bytes).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const version = JSON.parse(await readFile('package.json', 'utf8')).version;
  await verifyInstaller(process.argv[2] || `artifacts/AlNaser-Setup-${version}.exe`, process.argv[3] || 'release/AlNaser-Windows.exe', version);
}
