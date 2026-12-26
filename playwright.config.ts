import { defineConfig } from '@playwright/test';
import chromium from '@sparticuz/chromium';

const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || (process.platform === 'linux' ? await chromium.executablePath() : undefined);

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.e2e.ts',
  timeout: 45000,
  use: {
    baseURL: 'http://127.0.0.1:5173',
    viewport: { width: 1440, height: 900 },
    headless: true,
    launchOptions: { executablePath, args: process.platform === 'linux' ? chromium.args.filter((arg) => arg !== '--single-process' && arg !== '--no-zygote') : [] },
  },
  webServer: { command: 'npm run dev -- --port 5173', url: 'http://127.0.0.1:5173', reuseExistingServer: true, timeout: 30000 },
});
