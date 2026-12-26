import { readFile, writeFile } from 'node:fs/promises';
import * as PE from 'pe-library';
import * as ResEdit from 'resedit';

const file = 'release/AlNaser-Windows.exe';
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
version.setFileVersion(2, 0, 0, 0, 1033);
version.setProductVersion(2, 0, 0, 0, 1033);
version.setStringValues({ lang: 1033, codepage: 1200 }, { FileDescription: 'Al Naser Food Distribution', ProductName: 'Al Naser Food Distribution', CompanyName: 'Al Naser Food Distribution', OriginalFilename: 'AlNaser-Windows.exe', InternalName: 'AlNaser', LegalCopyright: 'Al Naser Food Distribution' });
version.outputToResourceEntries(resource.entries);
resource.outputResource(exe, true, false);
const generated = exe.getSectionByEntry(PE.Format.ImageDirectoryEntry.Resource);
if (!generated?.data || generated.info.virtualAddress !== resourceSection.virtualAddress) throw new Error('Resource section moved unexpectedly');
if (generated.data.byteLength > resourceSection.rawSize) throw new Error('Resource section is too large');
Buffer.from(generated.data).copy(data, resourceSection.rawPointer);
if (generated.data.byteLength < resourceSection.rawSize) data.fill(0, resourceSection.rawPointer + generated.data.byteLength, resourceSection.rawPointer + resourceSection.rawSize);
data.writeUInt32LE(generated.info.virtualSize, resourceSection.offset + 8);
data.writeUInt32LE(generated.info.virtualSize, pe + 24 + 112 + 2 * 8 + 4);
data.writeUInt16LE(2, pe + 24 + 68);
data.writeUInt32LE(0, pe + 24 + 64);
await writeFile(file, data);
console.log('Applied Al Naser icon, version information and Windows GUI subsystem.');
