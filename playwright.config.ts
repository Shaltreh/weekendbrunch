import { defineConfig } from '@playwright/test';
const baseURL=process.env.BRUNCH_TEST_URL ?? 'http://127.0.0.1:5173';
export default defineConfig({
  testDir:'./e2e',workers:1,timeout:45000,
  use:{baseURL,launchOptions:{executablePath:process.env.BRUNCH_BROWSER_PATH}},
  webServer:process.env.BRUNCH_TEST_URL ? undefined : {command:'node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort',url:'http://127.0.0.1:5173',reuseExistingServer:true},
});
