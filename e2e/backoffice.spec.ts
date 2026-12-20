import { expect, test } from '@playwright/test';
import { ADMIN, PREFIJO, SITIO, VENDEDOR, ingresar, ingresarComo, unico } from './ayuda';
import { crearPng } from './imagen';


test.describe('acceso', () => {
  test('rechaza una clave equivocada, entra con la correcta y cierra la sesión', async ({ page }) => {
    await page.goto('/admin/proyectos');
    await expect(page).toHaveURL(/\/ingresar/);
    await ingresar(page, ADMIN, 'clave-equivocada');
    await expect(page.getByRole('alert').filter({ hasText: 'no coinciden' })).toBeVisible();
    await expect(page.getByLabel('Correo')).toHaveValue(ADMIN);

    await ingresarComo(page, ADMIN, { nueva: true });
    const galletas = await page.context().cookies(`${SITIO}/admin`);
    expect(galletas.filter((c) => c.name.startsWith('gsg_')).map((c) => c.httpOnly)).toEqual([true, true]);

    await page.getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL(/\/ingresar/);
    await page.goto('/admin/usuarios');
    await expect(page).toHaveURL(/\/ingresar/);
  });

  test('renueva la sesión sola cuando vence el acceso', async ({ page, context }) => {
    await ingresarComo(page, ADMIN, { nueva: true });
    await context.clearCookies({ name: 'gsg_acceso' });
    await page.goto('/admin/usuarios');
    await expect(page.getByRole('heading', { name: 'Usuarios' })).toBeVisible();
    const galletas = await context.cookies(`${SITIO}/admin`);
    expect(galletas.some((c) => c.name === 'gsg_acceso')).toBe(true);
  });

  test('el vendedor solo ve proyectos, aunque escriba la dirección de otro módulo', async ({ page }) => {
    await ingresarComo(page, VENDEDOR);
    const menu = page.getByRole('navigation', { name: 'Backoffice' });
    await expect(menu.getByRole('link')).toHaveText(['Proyectos']);
    for (const ruta of ['/admin/usuarios', '/admin/leads']) {
      await page.goto(ruta);
      await expect(page).toHaveURL(/\/admin\/proyectos$/);
    }
  });
});

test('una cuenta nueva entra con su clave temporal, la cambia y queda operativa', async ({ page, browser }) => {
  const correo = `e2e-${unico()}@gsg.test`;
  await ingresarComo(page, ADMIN);
  await page.getByRole('link', { name: 'Usuarios' }).click();
  await page.getByRole('button', { name: 'Nueva cuenta' }).click();
  const dialogo = page.getByRole('dialog');
  await dialogo.getByLabel('Nombre').fill(`${PREFIJO} Persona`);
  await dialogo.getByLabel('Correo').fill('sin-arroba');
  await dialogo.getByRole('button', { name: 'Crear cuenta' }).click();
  await expect(dialogo.getByText('Escribe un correo válido')).toBeVisible();
  await dialogo.getByLabel('Correo').fill(correo);
  await dialogo.getByRole('button', { name: 'Crear cuenta' }).click();
  const clave = await page.getByRole('dialog', { name: 'Clave temporal' }).locator('code').innerText();
  await page.getByRole('button', { name: 'Ya la guardé' }).click();
  const fila = page.getByRole('row').filter({ hasText: correo });
  await expect(fila).toContainText('Aún usa la clave temporal');
  await fila.getByRole('button', { name: 'Editar' }).click();
  await page.getByRole('dialog').getByLabel('Nombre').fill(`${PREFIJO} Persona Editada`);
  await page.getByRole('dialog').getByRole('button', { name: 'Guardar' }).click();
  await expect(fila).toContainText(`${PREFIJO} Persona Editada`);

  const otra = await (await browser.newContext()).newPage();
  await ingresar(otra, correo, clave);
  await expect(otra).toHaveURL(/\/admin\/cuenta/);
  await otra.goto('/admin/proyectos');
  await expect(otra).toHaveURL(/\/admin\/cuenta/);
  await otra.getByLabel('Clave temporal').fill(clave);
  await otra.getByLabel('Clave nueva', { exact: true }).fill('OtraClave2026');
  await otra.getByLabel('Repite la clave nueva').fill('OtraClave2027');
  await otra.getByRole('button', { name: 'Cambiar clave' }).click();
  await expect(otra.getByText('no coinciden')).toBeVisible();
  await otra.getByLabel('Clave temporal').fill(clave);
  await otra.getByLabel('Clave nueva', { exact: true }).fill('OtraClave2026');
  await otra.getByLabel('Repite la clave nueva').fill('OtraClave2026');
  await otra.getByRole('button', { name: 'Cambiar clave' }).click();
  await expect(otra.getByText('Tu clave quedó cambiada')).toBeVisible();
  await otra.getByRole('link', { name: 'Proyectos' }).click();
  await expect(otra.getByRole('heading', { name: 'Proyectos', level: 1 })).toBeVisible();

  // Al desactivarla pierde el acceso de inmediato.
  await fila.getByRole('button', { name: 'Desactivar' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Desactivar' }).click();
  await expect(fila).toContainText('Inactivo');
  await otra.goto('/admin/proyectos');
  await expect(otra).toHaveURL(/\/ingresar/);
});

test('un vendedor crea, completa, publica y archiva un proyecto', async ({ page, browser }) => {
  const nombre = `${PREFIJO} Edificio ${unico()}`;
  const visitante = await (await browser.newContext()).newPage();
  await ingresarComo(page, VENDEDOR);
  await page.getByRole('button', { name: 'Nuevo proyecto' }).click();
  await page.getByRole('dialog').getByLabel('Nombre').fill(nombre);
  await page.getByRole('dialog').getByLabel('Comuna').selectOption('Vitacura');
  await page.getByRole('button', { name: 'Crear borrador' }).click();
  await expect(page.getByRole('heading', { name: nombre })).toBeVisible();
  await expect(page.getByText('Agrega al menos una tipología.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Publicar' })).toBeDisabled();

  await page.getByLabel('Descripción').fill('Descripción visible para todos');
  await page.getByLabel('Año').fill('2030');
  await page.getByRole('button', { name: 'Agregar tipología' }).click();
  const tipologia = page.getByRole('group', { name: /^Tipología/ });
  await tipologia.getByLabel('Dormitorios').selectOption('2');
  await tipologia.getByLabel('Superficie útil').fill('45,5');
  await tipologia.getByLabel('Precio desde').fill('4250');
  await tipologia.getByLabel('Precio anterior').fill('abc');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(tipologia.getByText('Escribe un número')).toBeVisible();
  await expect(tipologia.getByLabel('Precio anterior')).toBeFocused();
  await tipologia.getByLabel('Precio anterior').fill('4.100');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(tipologia.getByText('El precio anterior debe ser mayor')).toBeVisible();
  await tipologia.getByLabel('Precio anterior').fill('4.400');

  const interno = page.getByRole('region', { name: 'Datos internos' });
  await interno.getByLabel('Inmobiliaria').fill(`${PREFIJO} Constructora Reservada`);
  await interno.getByLabel('Comisión').fill('3,5');
  await interno.getByLabel('Notas').fill('nota-muy-reservada');
  await interno.getByLabel('Agregar documentos').setInputFiles({ name: 'Lista interna.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 e2e') });
  await expect(interno.getByRole('button', { name: 'Lista interna.pdf' })).toBeVisible();
  await page.getByLabel('Agregar fotos').setInputFiles([
    { name: 'fachada.png', mimeType: 'image/png', buffer: crearPng(1200, 800) },
    { name: 'living.png', mimeType: 'image/png', buffer: crearPng(800, 600) },
    { name: 'roto.png', mimeType: 'image/png', buffer: Buffer.from('esto no es una imagen') },
  ]);
  await expect(page.locator('.foto-item')).toHaveCount(2);
  await expect(page.getByText('No se pudo leer "roto.png"')).toBeVisible();
  const segunda = await page.locator('.foto-item img').nth(1).getAttribute('src');
  await page.getByRole('button', { name: 'Usar de portada' }).click();
  await expect(page.locator('.foto-item img').first()).toHaveAttribute('src', segunda as string);
  await page.getByLabel(/^Plano de/).setInputFiles({ name: 'plano.png', mimeType: 'image/png', buffer: crearPng(900, 900, [246, 244, 241]) });
  await expect(tipologia.getByRole('link', { name: 'Ver plano' })).toBeVisible();

  await page.getByRole('button', { name: 'Guardar y publicar' }).click();
  await expect(page.getByText('Publicado. Ya se ve en el sitio.')).toBeVisible();

  const direccion = await page.getByRole('link', { name: 'Ver en el sitio' }).getAttribute('href');
  await visitante.goto(direccion as string);
  await expect(visitante.getByRole('heading', { name: nombre })).toBeVisible();
  await expect(visitante.getByRole('row').filter({ hasText: '2D+1B' })).toContainText('UF 4.250');
  await expect(visitante.locator('.ficha__foto img')).toBeVisible();
  const plano = await visitante.getByRole('link', { name: /Ver plano/ }).getAttribute('href');
  expect((await visitante.request.get(plano as string)).status()).toBe(200);
  const codigo = await visitante.content();
  expect(codigo).not.toContain('Reservada');
  expect(codigo).not.toContain('nota-muy-reservada');
  expect(codigo).not.toContain('Lista interna');
  await visitante.goto('/proyectos?comuna=Vitacura');
  await expect(visitante.getByRole('link', { name: new RegExp(nombre) })).toContainText('Desde UF 4.250');

  // Un cambio guardado se ve de inmediato en el sitio.
  await tipologia.getByLabel('Precio desde').fill('4.190');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByText('Cambios guardados.')).toBeVisible();
  await visitante.goto(direccion as string);
  await expect(visitante.getByRole('row').filter({ hasText: '2D+1B' })).toContainText('UF 4.190');

  await page.getByRole('button', { name: 'Archivar' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Archivar' }).click();
  await expect(page.getByText('Archivado. Ya no se ve en el sitio.')).toBeVisible();
  const respuesta = await visitante.goto(direccion as string);
  expect(respuesta?.status()).toBe(404);
});

test('avisa si dos personas editan el mismo proyecto y si se sale sin guardar', async ({ page, browser }) => {
  const nombre = `${PREFIJO} Compartido ${unico()}`;
  await ingresarComo(page, VENDEDOR);
  await page.getByRole('button', { name: 'Nuevo proyecto' }).click();
  await page.getByRole('dialog').getByLabel('Nombre').fill(nombre);
  await page.getByRole('dialog').getByLabel('Comuna').selectOption('Macul');
  await page.getByRole('button', { name: 'Crear borrador' }).click();
  await expect(page.getByRole('heading', { name: nombre })).toBeVisible();

  const otra = await (await browser.newContext()).newPage();
  await ingresarComo(otra, ADMIN);
  await otra.goto(page.url());
  await otra.getByLabel('Dirección').fill('Primera en guardar 1');
  await otra.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(otra.getByText('Cambios guardados.')).toBeVisible();

  await page.getByLabel('Dirección').fill('Segunda en guardar 2');
  await page.getByRole('button', { name: 'Guardar cambios' }).click();
  await expect(page.getByText('Otra persona guardó cambios')).toBeVisible();

  page.once('dialog', (aviso) => void aviso.dismiss());
  await page.getByRole('navigation', { name: 'Backoffice' }).getByRole('link', { name: 'Proyectos' }).click();
  await expect(page.getByLabel('Dirección')).toHaveValue('Segunda en guardar 2');

  await otra.getByRole('button', { name: 'Eliminar borrador' }).click();
  await otra.getByRole('dialog').getByRole('button', { name: 'Eliminar borrador' }).click();
  await expect(otra).toHaveURL(/\/admin\/proyectos$/);
});
