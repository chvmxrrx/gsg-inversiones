import { defineConfig } from '@playwright/test';
import { BACKEND, SITIO } from './e2e/ayuda';

/**
 * Pruebas con navegador contra el ambiente local. Necesitan el backend en ../gsg-backend,
 * o en la carpeta que indique BACKEND, ya preparado con "npm run preparar".
 * Usan Edge, que viene con Windows. En otro sistema: npx playwright install chromium y NAVEGADOR=chromium.
 * Para probar otra dirección, por ejemplo la versión de producción: SITIO=http://localhost:3001
 */
export default defineConfig({
  testDir: './e2e',
  globalTeardown: './e2e/limpiar.ts',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  // Comparten la misma base: van de a una.
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: SITIO,
    channel: process.env.NAVEGADOR === 'chromium' ? undefined : 'msedge',
    locale: 'es-CL',
    trace: 'retain-on-failure',
  },
  webServer: process.env.SITIO
    ? undefined
    : [
        { command: 'npm run dev', cwd: BACKEND, url: 'http://localhost:4000/salud', reuseExistingServer: true, timeout: 120_000 },
        { command: 'npm run dev', url: 'http://localhost:3000/ingresar', reuseExistingServer: true, timeout: 120_000 },
      ],
});
