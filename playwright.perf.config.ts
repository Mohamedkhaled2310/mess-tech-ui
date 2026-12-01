import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/performance', workers: 1, timeout: 360_000,
  use: { baseURL: 'http://localhost:3000' },
  webServer: [
    { command: 'dotnet run -c Release --project MesStore-back/src/MesStore.Api --launch-profile http', url: 'http://localhost:5188/openapi/v1.json', timeout: 180_000 },
    { command: 'npm run start -- --port 3000', url: 'http://localhost:3000', timeout: 60_000 },
  ],
});
