import 'server-only';
import type { Permiso, Sesion, UsuarioSesion } from '@/contrato';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { llamarConSesion } from './api';
import { COOKIE_ACCESO, COOKIE_RENOVACION, opcionesCookie } from './cookies';

/** Persona que usa el backoffice. Se consulta una vez por petición. */
export const usuarioActual = cache(() => llamarConSesion<UsuarioSesion>('/sesion'));

/** Protege una página. La API vuelve a revisar el permiso en cada operación. */
export async function exigirPermiso(permiso: Permiso): Promise<UsuarioSesion> {
  const usuario = await usuarioActual();
  if (usuario.debeCambiarClave) redirect('/admin/cuenta');
  if (!usuario.permisos.includes(permiso)) redirect('/admin');
  return usuario;
}

export async function guardarSesion({ tokenAcceso, tokenRenovacion }: Sesion): Promise<void> {
  const galletas = await cookies();
  galletas.set(COOKIE_ACCESO, tokenAcceso, opcionesCookie);
  galletas.set(COOKIE_RENOVACION, tokenRenovacion, opcionesCookie);
}

export async function borrarSesion(): Promise<void> {
  const galletas = await cookies();
  for (const nombre of [COOKIE_ACCESO, COOKIE_RENOVACION]) galletas.delete({ name: nombre, path: opcionesCookie.path });
}
