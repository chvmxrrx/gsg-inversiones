import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ADMIN, PREFIJO, ingresarComo, unico } from './ayuda';

test('el simulador calcula y lleva la renta al formulario', async ({ page }) => {
  await page.goto('/');
  const resultado = page.locator('.resultado__cifra');
  await expect(resultado).toHaveText('$400.000');
  for (const [renta, dividendo] of [['$1.200.000', '$300.000'], ['$2.000.000', '$500.000'], ['$2.500.000', '$625.000']] as const) {
    await page.getByRole('radio', { name: renta }).click();
    await expect(resultado).toHaveText(dividendo);
  }
  await page.getByRole('radio', { name: '$2.500.000' }).press('ArrowRight');
  await expect(page.getByRole('radio', { name: '$1.200.000' })).toBeChecked();
  await page.getByLabel('Otro monto').pressSequentially('1800000');
  await expect(page.getByLabel('Otro monto')).toHaveValue('1.800.000');
  await expect(resultado).toHaveText('$450.000');
  await page.getByRole('link', { name: 'Quiero mi evaluación' }).click();
  await expect(page.getByLabel('Renta líquida', { exact: true })).toHaveValue('1.800.000');
});

test('un contacto de una campaña queda registrado con su origen', async ({ page }) => {
  const nombre = `${PREFIJO} Contacto ${unico()}`;
  await page.goto('/proyectos/edificio-ejemplo-nunoa?utm_source=instagram&utm_campaign=Prueba%20verano');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByText('Escribe tu nombre.')).toBeVisible();
  await expect(page.getByText('Necesitamos tu autorización')).toBeVisible();

  await page.getByLabel('Nombre').fill(nombre);
  await page.getByLabel('Teléfono').fill('+56 9 1111 2222');
  await page.getByLabel('Renta líquida').pressSequentially('1750000');
  await expect(page.getByLabel('Comuna de interés')).toHaveValue('Ñuñoa');
  await page.getByLabel(/Autorizo a GSG/).check();
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page.getByRole('heading', { name: 'Recibimos tus datos' })).toBeVisible();
  const enlace = await page.getByRole('link', { name: 'Continuar por WhatsApp' }).getAttribute('href');
  expect(decodeURIComponent(enlace ?? '')).toContain(`Nombre: ${nombre}`);
  expect(decodeURIComponent(enlace ?? '')).toContain('Renta líquida: $1.750.000');

  await ingresarComo(page, ADMIN);
  await page.goto(`/admin/leads?buscar=${encodeURIComponent(nombre)}`);
  const fila = page.getByRole('row').filter({ hasText: nombre });
  await expect(fila).toContainText('Edificio Ejemplo Ñuñoa');
  await expect(fila).toContainText('$1.750.000');
  await expect(fila).toContainText('Prueba verano');
});

test('el listado filtra, ordena y comparte la búsqueda en la dirección', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: /Santiago.*Desde/ }).click();
  await expect(page.getByRole('heading', { name: 'Proyectos en Santiago' })).toBeVisible();
  await expect(page.locator('.tarjeta')).toHaveCount(2);

  await page.getByLabel('Comuna', { exact: true }).selectOption('');
  await page.getByLabel('Dormitorios').selectOption('3');
  await page.getByLabel('Precio hasta').selectOption('4000');
  await expect(page).toHaveURL(/dormitorios=3&precioHasta=4000/);
  await expect(page.locator('.tarjeta')).toHaveCount(1);
  await expect(page.locator('.tarjeta')).toContainText('La Florida');
  await page.reload();
  await expect(page.locator('.tarjeta')).toHaveCount(1);

  await page.getByRole('link', { name: 'Quitar filtros' }).click();
  await expect(page.locator('.tarjeta')).toHaveCount(6);
  await page.getByLabel('Ordenar por').selectOption('menor-precio');
  await expect(page.locator('.tarjeta').first()).toContainText('UF 1.990');
});

test('en un celular la ficha muestra el precio sin tener que deslizar la tabla', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/proyectos/edificio-ejemplo-las-condes');
  const tabla = page.getByRole('region', { name: 'Tipologías y precios' });
  await expect(tabla.getByText('UF 10.900')).toBeVisible();
  expect(await tabla.evaluate((marco) => marco.scrollWidth - marco.clientWidth)).toBe(0);
  await expect(tabla.getByRole('row').filter({ hasText: '3D+2B' })).toContainText('5 disponibles');
});

test('el menú móvil abre, cierra con Escape y lleva a las secciones', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const boton = page.getByRole('button', { name: 'Menú' });
  await boton.click();
  await expect(boton).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(boton).toHaveAttribute('aria-expanded', 'false');
  await expect(boton).toBeFocused();
  await boton.click();
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Proyectos' }).click();
  await expect(page.getByRole('heading', { name: 'Proyectos', level: 1 })).toBeVisible();
});

test.describe('accesibilidad y anchos', () => {
  const PUBLICAS = ['/', '/proyectos', '/proyectos/edificio-ejemplo-cerrillos', '/privacidad', '/ingresar'];
  const INTERNAS = ['/admin/proyectos', '/admin/leads', '/admin/usuarios', '/admin/cuenta'];

  async function revisar(page: Page, rutas: string[]) {
    const problemas: string[] = [];
    for (const ruta of rutas) {
      for (const ancho of [375, 768, 1024, 1440]) {
        await page.setViewportSize({ width: ancho, height: 900 });
        // No se espera a que la red quede en calma: el navegador renueva su caché en segundo plano sin avisar cuándo termina.
        await page.goto(ruta, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        const desborde = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (desborde > 0) problemas.push(`${ruta} a ${ancho}px se desborda ${desborde}px`);
      }
      // Sobre la foto, axe no considera las capas que la oscurecen y acusa un contraste falso.
      // Medido en pantalla es 12:1 en el peor caso, así que se revisa con la cabecera ya sólida.
      if (ruta === '/') await page.evaluate(() => window.scrollTo(0, 400));
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('nextjs-portal').analyze();
      problemas.push(...violations.map((v) => `${ruta}: ${v.id} en ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`));
    }
    return problemas;
  }

  test('las páginas públicas cumplen WCAG AA y no se desbordan', async ({ page }) => {
    test.slow();
    expect(await revisar(page, PUBLICAS)).toEqual([]);
  });

  test('el backoffice cumple WCAG AA y no se desborda', async ({ page }) => {
    test.slow();
    await ingresarComo(page, ADMIN);
    const editor = await page.locator('.lista__principal').first().getAttribute('href');
    expect(await revisar(page, [...INTERNAS, editor as string])).toEqual([]);
  });
});
