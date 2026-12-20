import { expect, type Cookie, type Page } from '@playwright/test';

export const SITIO = process.env.SITIO ?? 'http://localhost:3000';
/** Carpeta del backend, para levantarlo y limpiar los datos de prueba. */
export const BACKEND = process.env.BACKEND ?? '../gsg-backend';
/** Todo lo que crean las pruebas empieza así, y el backend lo borra al terminar. */
export const PREFIJO = 'E2E';
export const CLAVE = 'GsgLocal2026';
export const ADMIN = 'admin@gsg.test';
export const VENDEDOR = 'vendedor1@gsg.test';
/** Distingue los datos de cada ejecución. */
export const unico = () => Math.random().toString(36).slice(2, 8);

export async function ingresar(pagina: Page, correo: string, clave = CLAVE) {
  await pagina.goto('/ingresar');
  await pagina.getByLabel('Correo').fill(correo);
  await pagina.getByLabel('Clave').fill(clave);
  await pagina.getByRole('button', { name: 'Ingresar' }).click();
}

const sesiones = new Map<string, Cookie[]>();

/** Entra al backoffice. Reutiliza la sesión, porque la API limita los ingresos por minuto. */
export async function ingresarComo(pagina: Page, correo: string, { nueva = false } = {}) {
  const guardada = sesiones.get(correo);
  if (guardada && !nueva) {
    await pagina.context().addCookies(guardada);
    await pagina.goto('/admin/proyectos');
  } else {
    await ingresar(pagina, correo);
  }
  await expect(pagina.getByRole('heading', { name: 'Proyectos', level: 1 })).toBeVisible();
  if (!guardada && !nueva) sesiones.set(correo, await pagina.context().cookies(`${SITIO}/admin`));
}
