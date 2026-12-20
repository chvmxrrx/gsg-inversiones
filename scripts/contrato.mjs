/**
 * El contrato (validaciones, tipos, permisos y formatos) pertenece al backend, en src/contrato.
 * Este proyecto guarda una copia idéntica en la misma ruta.
 *
 *   npm run contrato:revisar      avisa si la copia quedó distinta
 *   npm run contrato:actualizar   vuelve a copiarlo desde el backend
 */
import { copyFileSync, existsSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const BACKEND = process.env.BACKEND ?? '../gsg-backend';
const origen = join(BACKEND, 'src/contrato');
const copia = 'src/contrato';
const soloRevisar = process.argv.includes('--revisar');

if (!existsSync(origen)) {
  if (!soloRevisar) {
    console.error(`No encontré el backend en ${BACKEND}. Si está en otra carpeta, ejecuta con BACKEND=ruta.`);
    process.exit(1);
  }
  console.log('Contrato sin revisar: el backend no está en este equipo.');
  process.exit(0);
}

// Los saltos de línea pueden variar entre equipos y no son un cambio.
const leer = (carpeta, archivo) => (existsSync(join(carpeta, archivo)) ? readFileSync(join(carpeta, archivo), 'utf8').replaceAll('\r\n', '\n') : null);
const archivos = [...new Set([...readdirSync(origen), ...readdirSync(copia)])].sort();
const distintos = archivos.filter((archivo) => leer(origen, archivo) !== leer(copia, archivo));

if (distintos.length === 0) {
  console.log('El contrato está al día con el backend.');
} else if (soloRevisar) {
  console.error(`El contrato cambió en el backend: ${distintos.join(', ')}.\nEjecuta "npm run contrato:actualizar" y después "npm run typecheck" para ver qué ajustar.`);
  process.exit(1);
} else {
  for (const archivo of distintos) {
    if (existsSync(join(origen, archivo))) copyFileSync(join(origen, archivo), join(copia, archivo));
    else rmSync(join(copia, archivo));
  }
  console.log(`Contrato actualizado: ${distintos.join(', ')}. Ejecuta "npm run typecheck" para ver qué ajustar.`);
}
