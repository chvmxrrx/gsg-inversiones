'use server';

import { erroresPorCampo, esquemaCambioClave, esquemaIngreso, type Sesion } from '@/contrato';
import { redirect } from 'next/navigation';
import { llamar, llamarConSesion } from '../api';
import { intentar } from '../resultado';
import { borrarSesion, guardarSesion } from '../sesion';

export interface EstadoFormulario {
  mensaje?: string;
  errores?: Record<string, string>;
  valores?: Record<string, string>;
}

export async function ingresar(_anterior: EstadoFormulario, formulario: FormData): Promise<EstadoFormulario> {
  const valores = { correo: String(formulario.get('correo') ?? '') };
  const datos = esquemaIngreso.safeParse({ ...valores, clave: formulario.get('clave') });
  if (!datos.success) return { errores: erroresPorCampo(datos.error.issues), valores };
  const sesion = await intentar(() => llamar<Sesion>('/sesion', { metodo: 'POST', cuerpo: datos.data, conIp: true }));
  if (!sesion.ok) return { mensaje: sesion.mensaje, valores };
  await guardarSesion(sesion.datos);
  redirect(sesion.datos.usuario.debeCambiarClave ? '/admin/cuenta' : '/admin');
}

export async function salir(): Promise<void> {
  // Aunque la API no responda, este navegador queda sin sesión.
  await intentar(() => llamarConSesion('/sesion', { metodo: 'DELETE' }));
  await borrarSesion();
  redirect('/ingresar');
}

export async function cambiarClave(_anterior: EstadoFormulario & { listo?: boolean }, formulario: FormData): Promise<EstadoFormulario & { listo?: boolean }> {
  const nueva = String(formulario.get('nueva') ?? '');
  const datos = esquemaCambioClave.safeParse({ actual: formulario.get('actual'), nueva });
  const errores = datos.success ? {} : erroresPorCampo(datos.error.issues);
  if (nueva !== formulario.get('repetida')) errores.repetida = 'Las dos claves nuevas no coinciden.';
  if (!datos.success || Object.keys(errores).length > 0) return { errores };

  const sesion = await intentar(() => llamarConSesion<Sesion>('/sesion/clave', { metodo: 'PUT', cuerpo: datos.data, conIp: true }));
  if (!sesion.ok) return { mensaje: Object.keys(sesion.errores).length > 0 ? undefined : sesion.mensaje, errores: sesion.errores };
  await guardarSesion(sesion.datos);
  return { listo: true };
}
