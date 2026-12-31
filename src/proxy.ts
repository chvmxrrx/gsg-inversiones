import type { Sesion } from '@/contrato';
import { NextResponse, type NextRequest } from 'next/server';
import { COOKIE_ACCESO, COOKIE_RENOVACION, opcionesCookie } from './lib/cookies';

export const config = { matcher: ['/admin/:path*'] };

/**
 * Mantiene viva la sesión del backoffice: si el acceso está por vencer, lo renueva antes de
 * mostrar la página. No decide permisos; eso lo hace la API en cada operación.
 */
export async function proxy(peticion: NextRequest) {
  if (!process.env.API_URL?.trim() || !process.env.WEB_CLAVE?.trim()) {
    const destino = new URL('/ingresar?modo=preview', peticion.url);
    return NextResponse.redirect(destino);
  }

  const acceso = peticion.cookies.get(COOKIE_ACCESO)?.value;
  const renovacion = peticion.cookies.get(COOKIE_RENOVACION)?.value;
  if (acceso && segundosRestantes(acceso) > 60) return NextResponse.next();
  if (!renovacion) return irAlIngreso(peticion);

  let respuesta: Response;
  try {
    respuesta = await fetch(`${process.env.API_URL}/v1/sesion/renovar`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-clave': process.env.WEB_CLAVE ?? '' },
      body: JSON.stringify({ tokenRenovacion: renovacion }),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.next(); // Sin conexión con la API la página muestra su propio aviso.
  }
  if (respuesta.status === 401) return irAlIngreso(peticion, 'vencida');
  if (!respuesta.ok) return NextResponse.next();

  const sesion = (await respuesta.json()) as Sesion;
  // La página que se está por mostrar debe usar ya el acceso nuevo.
  peticion.cookies.set(COOKIE_ACCESO, sesion.tokenAcceso);
  peticion.cookies.set(COOKIE_RENOVACION, sesion.tokenRenovacion);
  const siguiente = NextResponse.next({ request: { headers: peticion.headers } });
  siguiente.cookies.set(COOKIE_ACCESO, sesion.tokenAcceso, opcionesCookie);
  siguiente.cookies.set(COOKIE_RENOVACION, sesion.tokenRenovacion, opcionesCookie);
  return siguiente;
}

function irAlIngreso(peticion: NextRequest, motivo?: string) {
  const destino = new URL('/ingresar', peticion.url);
  if (motivo) destino.searchParams.set('motivo', motivo);
  const respuesta = NextResponse.redirect(destino);
  for (const name of [COOKIE_ACCESO, COOKIE_RENOVACION]) respuesta.cookies.delete({ name, path: opcionesCookie.path });
  return respuesta;
}

function segundosRestantes(token: string): number {
  try {
    const datos = JSON.parse(Buffer.from(token.split('.')[1] ?? '', 'base64url').toString()) as { exp?: number };
    return (datos.exp ?? 0) - Date.now() / 1000;
  } catch {
    return 0;
  }
}
