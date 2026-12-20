import { execSync } from 'node:child_process';
import { BACKEND } from './ayuda';

/** El frontend no accede a la base: le pide al backend que borre lo que crearon las pruebas. */
export default function limpiar() {
  execSync('npm run pruebas:limpiar --silent', { cwd: BACKEND, stdio: 'inherit' });
}
