import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL: 'http://localhost:3000' },
  webServer: [
    {
      command: 'dotnet run --project MesStore-back/src/MesStore.Api --launch-profile http',
      url: 'http://localhost:5188/openapi/v1.json',
      reuseExistingServer: true,
      timeout: 120_000,
    },
    {
      command: 'npm run dev -- --port 3000',
      env: { NEXT_PUBLIC_API_URL: 'http://localhost:5188' },
      url: 'http://localhost:3000/auth/login',
      timeout: 120_000,
    },
  ],
});
