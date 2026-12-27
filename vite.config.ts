import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import assistantProxy from './electron/assistant-proxy.cjs';

const assistantMiddleware = () => ({ name: 'alnaser-assistant', configureServer(server: import('vite').ViteDevServer) { attachAssistant(server.middlewares); }, configurePreviewServer(server: import('vite').PreviewServer) { attachAssistant(server.middlewares); } });
function attachAssistant(middlewares: import('vite').Connect.Server) { middlewares.use(async (req, res, next) => { if (!req.url?.startsWith('/api/assistant')) return next(); try { const parts: Buffer[] = []; for await (const part of req) parts.push(Buffer.from(part)); const body = Buffer.concat(parts); const headers = new Headers(); for (const [key, value] of Object.entries(req.headers)) if (value) headers.set(key, Array.isArray(value) ? value.join(', ') : value); const request = new Request(`http://localhost${req.url}`, { method: req.method || 'GET', headers, ...(body.length ? { body } : {}) }); const response = await assistantProxy.handleAssistantRequest(request); res.statusCode = response.status; response.headers.forEach((value, key) => res.setHeader(key, value)); if (response.body) { const reader = response.body.getReader(); try { while (true) { const chunk = await reader.read(); if (chunk.done) break; res.write(Buffer.from(chunk.value)); } } finally { reader.releaseLock(); } } res.end(); } catch { if (!res.headersSent) res.statusCode = 500; res.end(JSON.stringify({ error: 'ارتباط با دستیار ممکن نشد.' })); } }); }

export default defineConfig({
  base: './',
  plugins: [react(), assistantMiddleware()],
  server: { host: '0.0.0.0', port: 5173, allowedHosts: true },
  preview: { host: '0.0.0.0', port: 4173, allowedHosts: true },
  build: { chunkSizeWarningLimit: 1000 },
});
