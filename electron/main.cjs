const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const assistantProxy = require('./assistant-proxy.cjs');
const assistantControllers = new Map();

const isDev = process.argv.includes('--dev');
let mainWindow;
const dataFile = () => path.join(app.getPath('userData'), 'al-naser-data.json');

async function writeAtomic(file, content) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temp = `${file}.tmp`;
  await fs.writeFile(temp, content, 'utf8');
  await fs.rename(temp, file);
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 980,
    minHeight: 700,
    title: 'آل ناصر | مدیریت فروش',
    backgroundColor: '#0c111b',
    icon: path.join(__dirname, '../build/icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.setMenuBarVisibility(false);
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!isDev && !url.startsWith('file:')) event.preventDefault();
  });
}

app.whenReady().then(() => {
  ipcMain.handle('assistant:status', async () => { const response = await assistantProxy.handleAssistantRequest(new Request('http://localhost/api/assistant/status')); return response.json(); });
  ipcMain.handle('assistant:start', async (event, id, input) => {
    if (event.sender !== mainWindow?.webContents || typeof id !== 'string' || !input || !['chat', 'test', 'speech', 'transcribe'].includes(input.action)) throw new Error('Invalid assistant request');
    const controller = new AbortController(); assistantControllers.set(id, controller); const send = (value) => { if (!event.sender.isDestroyed()) event.sender.send('assistant:stream', { id, ...value }); };
    void (async () => { try { const request = new Request(`http://localhost/api/assistant/${input.action}`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-alnaser-assistant': '1', ...(typeof input.key === 'string' ? { 'x-alnaser-ai-key': input.key } : {}) }, body: JSON.stringify(input.body || {}), signal: controller.signal }); const response = await assistantProxy.handleAssistantRequest(request); const headers = Object.fromEntries(response.headers.entries()); send({ type: 'start', status: response.status, headers }); if (response.body) { const reader = response.body.getReader(); try { while (true) { const chunk = await reader.read(); if (chunk.done) break; send({ type: 'chunk', data: Array.from(chunk.value) }); } } finally { reader.releaseLock(); } } send({ type: 'end' }); } catch (error) { if (error?.name !== 'AbortError') send({ type: 'error', message: 'ارتباط با سرویس دستیار قطع شد.' }); } finally { assistantControllers.delete(id); } })();
  });
  ipcMain.handle('assistant:cancel', (event, id) => { if (event.sender !== mainWindow?.webContents) return; assistantControllers.get(id)?.abort(); assistantControllers.delete(id); });
  ipcMain.handle('store:get', async () => {
    try { return JSON.parse(await fs.readFile(dataFile(), 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return null; throw error; }
  });
  ipcMain.handle('store:save', async (_event, payload) => {
    const data = payload.data ?? payload; if (!data?.encrypted && !payload.allowUnlock) { try { const current = JSON.parse(await fs.readFile(dataFile(), 'utf8')); if (current?.encrypted) return false; } catch (error) { if (error.code !== 'ENOENT') throw error; } }
    await writeAtomic(dataFile(), JSON.stringify(data, null, 2));
    return true;
  });
  ipcMain.handle('backup:auto', async (_event, payload) => {
    const directory = path.join(app.getPath('userData'), 'backups'); await fs.mkdir(directory, { recursive: true });
    const date = typeof payload.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(payload.date) ? payload.date : new Date().toISOString().slice(0, 10); await writeAtomic(path.join(directory, `${date}.json`), JSON.stringify(payload.data, null, 2));
    const files = (await fs.readdir(directory)).filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort().reverse();
    for (const file of files.slice(Math.max(1, Math.min(365, Number(payload.retention) || 7)))) await fs.unlink(path.join(directory, file));
    return true;
  });
  ipcMain.handle('backup:select-path', async () => { const result = await dialog.showOpenDialog(mainWindow, { title: 'انتخاب پوشهٔ پشتیبان آل ناصر', properties: ['openDirectory', 'createDirectory'] }); return result.canceled ? null : result.filePaths[0] || null; });
  ipcMain.handle('backup:test-path', async (_event, target) => { if (!target || !path.isAbsolute(target)) throw new Error('مسیر کامل پوشه را وارد کنید.'); if ([app.getPath('userData'), path.join(app.getPath('userData'), 'backups')].some((entry) => path.resolve(entry).toLowerCase() === path.resolve(target).toLowerCase())) throw new Error('مسیر خارجی باید متفاوت از پوشهٔ اطلاعات برنامه باشد.'); await fs.mkdir(target, { recursive: true }); const probe = path.join(target, `.alnaser-test-${Date.now()}`); await fs.writeFile(probe, 'Al Naser'); await fs.unlink(probe); return true; });
  ipcMain.handle('backup:external', async (_event, payload) => { if (!payload.path || !path.isAbsolute(payload.path)) throw new Error('مسیر کامل پوشه را وارد کنید.'); const target = payload.path; await fs.mkdir(target, { recursive: true }); const date = /^\d{4}-\d{2}-\d{2}$/.test(payload.date) ? payload.date : new Date().toISOString().slice(0, 10); await writeAtomic(path.join(target, `al-naser-backup-${date}.json`), JSON.stringify(payload.data, null, 2)); const files = (await fs.readdir(target)).filter((name) => /^al-naser-backup-\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort().reverse(); for (const file of files.slice(Math.max(1, Math.min(365, Number(payload.retention) || 7)))) await fs.unlink(path.join(target, file)); return true; });
  ipcMain.handle('backup:list', async () => {
    const directory = path.join(app.getPath('userData'), 'backups'); await fs.mkdir(directory, { recursive: true });
    const files = (await fs.readdir(directory)).filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name)).sort().reverse();
    return Promise.all(files.map(async (name) => ({ date: name.slice(0, 10), data: JSON.parse(await fs.readFile(path.join(directory, name), 'utf8')) })));
  });
  ipcMain.handle('backup:save', async (_event, data) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'ذخیرهٔ پشتیبان آل ناصر',
      defaultPath: `al-naser-backup-${new Date().toISOString().slice(0, 10)}.json`,
      filters: [{ name: 'پشتیبان JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return null;
    await writeAtomic(result.filePath, JSON.stringify(data, null, 2));
    return result.filePath;
  });
  ipcMain.handle('backup:open', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'بازیابی پشتیبان آل ناصر', properties: ['openFile'],
      filters: [{ name: 'پشتیبان JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePaths[0]) return null;
    return JSON.parse(await fs.readFile(result.filePaths[0], 'utf8'));
  });
  ipcMain.handle('print:show', () => mainWindow.webContents.print({ silent: false, printBackground: false, pageSize: 'A5' }));
  ipcMain.handle('pdf:save', async (_event, name) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'ذخیرهٔ PDF فاکتور', defaultPath: `${name}.pdf`,
      filters: [{ name: 'PDF', extensions: ['pdf'] }],
    });
    if (result.canceled || !result.filePath) return null;
    const data = await mainWindow.webContents.printToPDF({ pageSize: 'A5', printBackground: false, preferCSSPageSize: true, margins: { marginType: 'none' } });
    await fs.writeFile(result.filePath, data);
    return result.filePath;
  });
  ipcMain.handle('excel:save', async (_event, payload) => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'ذخیرهٔ فایل Excel', defaultPath: `${payload.name}.xlsx`,
      filters: [{ name: 'Excel', extensions: ['xlsx'] }],
    });
    if (result.canceled || !result.filePath) return null;
    await fs.writeFile(result.filePath, Buffer.from(payload.data));
    return result.filePath;
  });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
