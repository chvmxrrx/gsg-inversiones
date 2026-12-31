/**
 * Crea .env.local a partir de la configuración del backend local.
 * Si ya existe, no lo modifica.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BACKEND = process.env.BACKEND ?? '../gsg-backend';

if (existsSync('.env.local')) {
  console.log('.env.local ya existe, no se modifica.');
  process.exit(0);
}

const ejemplo = readFileSync('.env.example', 'utf8');
const origen = join(BACKEND, '.env');
if (!existsSync(origen)) {
  writeFileSync('.env.local', ejemplo);
  console.log(`.env.local creado sin API: no encontré ${origen}. El sitio funcionará en modo de vista previa.`);
  console.log('Para conectar el backend, indica su carpeta con BACKEND=ruta y vuelve a ejecutar "npm run preparar".');
  process.exit(0);
}

const leer = (nombre) => readFileSync(origen, 'utf8').match(new RegExp(`^${nombre}=(.*)$`, 'm'))?.[1].trim() ?? '';
const valores = { API_URL: `http://127.0.0.1:${leer('PORT') || 4000}`, WEB_CLAVE: leer('WEB_CLAVE'), ARCHIVOS_URL: leer('SUPABASE_URL') };
const contenido = Object.entries(valores).reduce(
  (texto, [nombre, valor]) => texto.replace(new RegExp(`^${nombre}=.*$`, 'm'), () => `${nombre}=${valor}`),
  ejemplo,
);
writeFileSync('.env.local', contenido);
console.log('.env.local creado. Con el backend encendido, ejecuta "npm run dev" y abre http://localhost:3000');
