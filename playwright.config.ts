import fs from 'node:fs';
import { defineConfig } from '@playwright/test';

const preinstalledChromium =
  '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

const launchOptions = fs.existsSync(preinstalledChromium)
  ? { executablePath: preinstalledChromium, args: ['--no-sandbox', '--disable-setuid-sandbox'] }
  : { args: ['--no-sandbox'] };

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  fullyParallel: false,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:4173',
    headless: true,
    launchOptions,
  },
  webServer: {
    command: 'npx vite preview --outDir out --port 4173 --host 127.0.0.1 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: false,
    timeout: 20_000,
  },
});
