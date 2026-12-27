import { readFile, writeFile } from 'node:fs/promises';
import * as PE from 'pe-library';
import * as ResEdit from 'resedit';

const file = process.argv[2] || 'release/AlNaser-Windows.exe';
const data = await readFile(file);
const pe = data.readUInt32LE(0x3c);
if (data.toString('ascii', pe, pe + 4) !== 'PE\0\0') throw new Error('Invalid Windows executable');
const sectionCount = data.readUInt16LE(pe + 6);
const optionalSize = data.readUInt16LE(pe + 20);
const sectionTable = pe + 24 + optionalSize;
const sections = Array.from({ length: sectionCount }, (_, index) => {
  const offset = sectionTable + index * 40;
  return { offset, name: data.toString('ascii', offset, offset + 8).replace(/\0/g, ''), virtualSize: data.readUInt32LE(offset + 8), virtualAddress: data.readUInt32LE(offset + 12), rawSize: data.readUInt32LE(offset + 16), rawPointer: data.readUInt32LE(offset + 20) };
});
const resourceSection = sections.find((section) => section.name === '.rsrc');
if (!resourceSection) throw new Error('Windows resource section was not found');
const embeddedIndex = sections.findIndex((section) => section.name === '.bun');
const parseData = Buffer.from(data);
if (embeddedIndex >= 0) parseData.writeUInt16LE(embeddedIndex, pe + 6);
const exe = PE.NtExecutable.from(parseData, { ignoreCert: true });
const resource = PE.NtExecutableResource.from(exe);
const icon = ResEdit.Data.IconFile.from(await readFile('build/icon.ico'));
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(resource.entries);
if (groups.length) {
  for (const group of groups) ResEdit.Resource.IconGroupEntry.replaceIconsForResource(resource.entries, group.id, group.lang, icon.icons.map((item) => item.data));
} else {
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(resource.entries, 101, 1033, icon.icons.map((item) => item.data));
}
const versions = ResEdit.Resource.VersionInfo.fromEntries(resource.entries);
const version = versions[0] || ResEdit.Resource.VersionInfo.create(1033, {}, []);
const parts = JSON.parse(await readFile('package.json', 'utf8')).version.split('.').map(Number); while (parts.length < 4) parts.push(0);
version.setFileVersion(parts[0], parts[1], parts[2], parts[3], 1033);
version.setProductVersion(parts[0], parts[1], parts[2], parts[3], 1033);
version.setStringValues({ lang: 1033, codepage: 1200 }, { FileDescription: 'Al Naser Food Distribution', ProductName: 'Al Naser Food Distribution', CompanyName: 'Al Naser Food Distribution', OriginalFilename: 'AlNaser-Windows.exe', InternalName: 'AlNaser', FileVersion: parts.join('.'), ProductVersion: parts.join('.'), LegalCopyright: 'Al Naser Food Distribution' });
version.outputToResourceEntries(resource.entries);
const manifestEntry = resource.entries.find((entry) => entry.type === 24 && entry.id === 1);
const manifest = resource.getResourceEntriesAsString(24, 1)[0]?.[1];
if (!manifestEntry || !manifest || !manifest.includes('{8e0f7a12-bfb3-4fe8-b9a5-48fd50a15a9a}')) throw new Error('Windows 10 compatibility manifest is missing');
const compatibleManifest = manifest.replace(/\s*<heapType[^>]*>SegmentHeap<\/heapType>/, '');
resource.replaceResourceEntryFromString(24, 1, manifestEntry.lang, compatibleManifest);
resource.outputResource(exe, true, false);
const generated = exe.getSectionByEntry(PE.Format.ImageDirectoryEntry.Resource);
if (!generated?.data || generated.info.virtualAddress !== resourceSection.virtualAddress) throw new Error('Resource section moved unexpectedly');
if (generated.data.byteLength > resourceSection.rawSize) throw new Error('Resource section is too large');
Buffer.from(generated.data).copy(data, resourceSection.rawPointer);
if (generated.data.byteLength < resourceSection.rawSize) data.fill(0, resourceSection.rawPointer + generated.data.byteLength, resourceSection.rawPointer + resourceSection.rawSize);
data.writeUInt32LE(generated.info.virtualSize, resourceSection.offset + 8);
data.writeUInt32LE(generated.info.virtualSize, pe + 24 + 112 + 2 * 8 + 4);
data.writeUInt16LE(2, pe + 24 + 68);
const checksum = PE.calculateCheckSumForPE(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
data.writeUInt32LE(checksum, pe + 24 + 64);
await writeFile(file, data);
console.log('Applied Al Naser icon, version information and Windows GUI subsystem.');
