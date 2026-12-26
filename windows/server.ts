import assets from './assets.json';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const dataDirectory = path.join(process.env.APPDATA || path.join(os.homedir(), '.al-naser'), 'AlNaser');
const dataFile = path.join(dataDirectory, 'al-naser-data.json'); const backupDirectory = path.join(dataDirectory, 'backups');
mkdirSync(dataDirectory, { recursive: true }); mkdirSync(backupDirectory, { recursive: true });
const mime: Record<string, string> = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json; charset=utf-8' };
const decode = (file: string) => Buffer.from(file, 'base64'); const health = { name: 'AlNaser', standalone: true };
const backupFiles = () => readdirSync(backupDirectory).filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort().reverse();
function validData(data: unknown) { if (!data || typeof data !== 'object') return false; const value = data as Record<string, unknown>; if (value.encrypted === true) return value.algorithm === 'AES-GCM' && typeof value.salt === 'string' && typeof value.iv === 'string' && typeof value.ciphertext === 'string'; return [1, 2].includes(Number(value.version)) && Array.isArray(value.documents) && !!value.settings; }
function writeAtomic(file: string, data: unknown) { const temp = `${file}.tmp`; writeFileSync(temp, JSON.stringify(data, null, 2), 'utf8'); renameSync(temp, file); }

const server = Bun.serve({ hostname: '127.0.0.1', port: Number(process.env.ALNASER_PORT || 0), fetch: async (request) => {
  const url = new URL(request.url);
  if (url.pathname === '/api/health') return Response.json(health);
  if (url.pathname === '/api/data') {
    if (request.method === 'GET') { try { return new Response(readFileSync(dataFile, 'utf8'), { headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } }); } catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return Response.json(null, { headers: { 'Cache-Control': 'no-store' } }); return new Response('Cannot read data', { status: 500 }); } }
    if (request.method === 'PUT') { try { const data = await request.json(); if (!validData(data)) return new Response('Invalid data', { status: 400 }); if (!(data as Record<string, unknown>).encrypted && request.headers.get('x-alnaser-unlock') !== '1' && existsSync(dataFile)) { const current = JSON.parse(readFileSync(dataFile, 'utf8')); if (current?.encrypted) return new Response('Protected data cannot be overwritten', { status: 409 }); } writeAtomic(dataFile, data); return Response.json({ ok: true }); } catch { return new Response('Cannot save data', { status: 500 }); } }
  }
  if (url.pathname === '/api/backups') {
    if (request.method === 'GET') { try { return Response.json(backupFiles().map((name) => ({ date: name.slice(0, 10), data: JSON.parse(readFileSync(path.join(backupDirectory, name), 'utf8')) })), { headers: { 'Cache-Control': 'no-store' } }); } catch { return new Response('Cannot read backups', { status: 500 }); } }
    if (request.method === 'PUT') { try { const payload = await request.json(); if (!validData(payload.data)) return new Response('Invalid data', { status: 400 }); const date = typeof payload.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(payload.date) ? payload.date : new Date().toISOString().slice(0, 10); writeAtomic(path.join(backupDirectory, `${date}.json`), payload.data); const retention = Math.max(1, Math.min(365, Number(payload.retention) || 7)); backupFiles().slice(retention).forEach((name) => unlinkSync(path.join(backupDirectory, name))); return Response.json({ ok: true }); } catch { return new Response('Cannot save backup', { status: 500 }); } }
  }
  if (url.pathname === '/api/shutdown' && request.method === 'POST') { setTimeout(() => process.exit(0), 100); return Response.json({ ok: true }); }
  if (url.pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
  let file = decodeURIComponent(url.pathname).replace(/^\/+/, ''); if (!file || file === 'index.html') file = 'index.html'; const encoded = (assets as Record<string, string>)[file]; if (!encoded) return new Response('Not found', { status: 404 });
  if (file === 'index.html') return new Response(decode(encoded).toString('utf8').replace('</head>', '<script>window.__AL_NASER_STANDALONE__=true;</script></head>'), { headers: { 'Content-Type': mime['.html'], 'Cache-Control': 'no-store' } });
  return new Response(decode(encoded), { headers: { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' } });
} });

const url = `http://127.0.0.1:${server.port}/`;
const candidates = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA].filter(Boolean).map((base) => path.join(base!, 'Microsoft/Edge/Application/msedge.exe'));
const edge = candidates.find((candidate) => existsSync(candidate));
if (!process.env.ALNASER_NO_BROWSER) { try { if (edge) Bun.spawn([edge, `--app=${url}`], { stdout: 'ignore', stderr: 'ignore' }); else Bun.spawn(['cmd.exe', '/c', 'start', '', url], { stdout: 'ignore', stderr: 'ignore' }); } catch { console.log(url); } }
console.log(`Al Naser is running at ${url}`);
